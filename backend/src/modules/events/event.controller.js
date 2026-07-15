const Event = require('./event.model');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

const listEvents = asyncHandler(async (req, res) => {
  const eventos = await Event.find({ estado: 'activo' }).sort({ fecha: 1 });
  return ok(res, eventos);
});

const getEvent = asyncHandler(async (req, res) => {
  const evento = await Event.findById(req.params.id);
  if (!evento) return fail(res, 'Evento no encontrado', 404);
  return ok(res, evento);
});

const createEvent = asyncHandler(async (req, res) => {
  const { nombre, descripcion, fecha, lugar, precio, cantidadDisponible, imagen } = req.body;

  if (!nombre || !fecha || !lugar || precio == null || cantidadDisponible == null) {
    return fail(res, 'Faltan campos obligatorios del evento', 422);
  }

  const evento = await Event.create({
    nombre,
    descripcion,
    fecha,
    lugar,
    precio,
    cantidadDisponible,
    imagen,
    creadoPor: req.user.id,
  });

  return ok(res, evento, 'Evento creado', 201);
});

const updateEvent = asyncHandler(async (req, res) => {
  const evento = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!evento) return fail(res, 'Evento no encontrado', 404);
  return ok(res, evento, 'Evento actualizado');
});

module.exports = { listEvents, getEvent, createEvent, updateEvent };
