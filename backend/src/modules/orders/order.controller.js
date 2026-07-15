const mongoose = require('mongoose');
const Order = require('./order.model');
const Event = require('../events/event.model');
const User = require('../users/user.model');
const { createTicketsForOrder, sendTicketsEmail } = require('../tickets/ticket.service');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

/**
 * Crea una orden de compra + sus tickets de forma ATÓMICA:
 * - Verifica cupos disponibles
 * - Incrementa cantidadVendida del evento
 * - Crea la Order
 * - Crea los N Tickets asociados
 * Todo dentro de una única transacción Mongo: si algo falla, se revierte TODO
 * (nunca queda un evento con cupos descontados sin tickets, ni tickets sin orden).
 *
 * El envío del email ocurre DESPUÉS de confirmar la transacción (no debe
 * bloquear ni revertir la compra si el correo falla).
 */
const createOrder = asyncHandler(async (req, res) => {
  const { eventId, cantidadTickets } = req.body;
  const userId = req.user.id;

  if (!eventId || !cantidadTickets || cantidadTickets < 1) {
    return fail(res, 'eventId y cantidadTickets (>=1) son obligatorios', 422);
  }

  const session = await mongoose.startSession();
  let orderCreada;
  let ticketsCreados;
  let eventoRef;

  try {
    await session.withTransaction(async () => {
      const evento = await Event.findById(eventId).session(session);
      if (!evento) throw Object.assign(new Error('Evento no encontrado'), { status: 404 });
      if (evento.estado !== 'activo') throw Object.assign(new Error('El evento no está activo'), { status: 409 });

      const cuposDisponibles = evento.cantidadDisponible - evento.cantidadVendida;
      if (cuposDisponibles < cantidadTickets) {
        throw Object.assign(new Error(`Solo quedan ${cuposDisponibles} cupos disponibles`), { status: 409 });
      }

      const total = evento.precio * cantidadTickets;

      const [order] = await Order.create(
        [
          {
            userId,
            eventId,
            cantidadTickets,
            precioUnitario: evento.precio,
            total,
            // En v1 se marca 'pagado' directamente (simulación de pago).
            // Cuando se integre pasarela real, esto debe iniciar en 'pendiente'
            // y confirmarse vía webhook antes de generar tickets.
            estadoPago: 'pagado',
          },
        ],
        { session }
      );

      evento.cantidadVendida += cantidadTickets;
      await evento.save({ session });

      const tickets = await createTicketsForOrder({ order, event: evento, session });

      orderCreada = order;
      ticketsCreados = tickets;
      eventoRef = evento;
    });
  } finally {
    session.endSession();
  }

  // Envío de email fuera de la transacción (no crítico para la atomicidad de los datos)
  try {
    const user = await User.findById(userId);
    await sendTicketsEmail({ user, event: eventoRef, tickets: ticketsCreados });
  } catch (err) {
    console.error('[ORDER] La orden se creó correctamente pero falló el envío del email:', err.message);
  }

  return ok(
    res,
    { order: orderCreada, tickets: ticketsCreados },
    'Compra realizada. Revisa tu correo y tu perfil para ver tus tickets.',
    201
  );
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return fail(res, 'Orden no encontrada', 404);
  if (String(order.userId) !== req.user.id && req.user.rol !== 'admin') {
    return fail(res, 'No autorizado', 403);
  }
  return ok(res, order);
});

module.exports = { createOrder, getOrder };
