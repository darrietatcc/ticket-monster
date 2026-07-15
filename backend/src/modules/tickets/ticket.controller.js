const Ticket = require('./ticket.model');
const { generateQrImage } = require('./ticket.service');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

/**
 * Tickets del usuario autenticado (para mostrarlos en su perfil).
 */
const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find({ userId: req.user.id })
    .populate('eventId', 'nombre fecha lugar imagen')
    // La orden se popula para que el perfil pueda agrupar las entradas por
    // compra y mostrar fecha, total y estado de pago de cada transaccion.
    .populate('orderId', 'total cantidadTickets precioUnitario estadoPago createdAt')
    .sort({ createdAt: -1 });

  return ok(res, tickets);
});

const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate('eventId', 'nombre fecha lugar imagen');
  if (!ticket) return fail(res, 'Ticket no encontrado', 404);

  if (String(ticket.userId) !== req.user.id && req.user.rol !== 'admin') {
    return fail(res, 'No autorizado', 403);
  }

  return ok(res, ticket);
});

/**
 * Devuelve la imagen QR (data URL base64) para mostrarla en la app/perfil.
 * No expone el hash de firma directamente para no facilitar su reutilización;
 * solo entrega la imagen ya lista para renderizar en un <img>.
 */
const getTicketQr = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return fail(res, 'Ticket no encontrado', 404);

  if (String(ticket.userId) !== req.user.id && req.user.rol !== 'admin') {
    return fail(res, 'No autorizado', 403);
  }

  const dataUrl = await generateQrImage(ticket);
  return ok(res, { qrImage: dataUrl, estado: ticket.estado });
});

module.exports = { getMyTickets, getTicketById, getTicketQr };
