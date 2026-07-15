const Ticket = require('../tickets/ticket.model');
const { verifyQrPayload } = require('../../utils/qrToken');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

/**
 * Escanea y marca el ingreso de un ticket.
 * Body: { qrPayload: "<uuid>.<firma>" } tal como sale de la cámara.
 *
 * Atomicidad: usamos findOneAndUpdate con la condición estado:'emitido'
 * en el mismo filtro. Si dos controles escanean el mismo ticket al mismo
 * tiempo, Mongo garantiza que solo UNA de las dos operaciones lo actualice;
 * la otra no encontrará el documento (porque ya no cumple estado:'emitido')
 * y responderá "ya ingresado", sin necesidad de transacción explícita.
 */
const scanTicket = asyncHandler(async (req, res) => {
  const { qrPayload } = req.body;
  if (!qrPayload) return fail(res, 'qrPayload es obligatorio', 422);

  const { valid, uuid } = verifyQrPayload(qrPayload);
  if (!valid) return fail(res, 'QR inválido o alterado', 400);

  const ticket = await Ticket.findOneAndUpdate(
    { codigoUuid: uuid, estado: 'emitido' },
    { estado: 'ingresado', fechaIngreso: new Date(), escaneadoPor: req.user.id },
    { new: true }
  ).populate('eventId', 'nombre fecha lugar').populate('userId', 'nombre email');

  if (ticket) {
    return ok(res, {
      resultado: 'ingresado',
      ticket,
    }, 'Ingreso registrado correctamente');
  }

  // No se actualizó: o no existe, o ya estaba ingresado/anulado. Distinguimos para dar buen feedback.
  const existente = await Ticket.findOne({ codigoUuid: uuid })
    .populate('eventId', 'nombre fecha lugar')
    .populate('userId', 'nombre email');

  if (!existente) return fail(res, 'Ticket no encontrado', 404);

  if (existente.estado === 'ingresado') {
    return fail(res, `Este ticket ya fue ingresado el ${existente.fechaIngreso.toLocaleString()}`, 409, {
      resultado: 'ya_ingresado',
      ticket: existente,
    });
  }

  return fail(res, 'Ticket anulado, no puede ingresar', 409, {
    resultado: 'anulado',
    ticket: existente,
  });
});

module.exports = { scanTicket };
