const { fail } = require('../utils/apiResponse');

/**
 * Middleware final de manejo de errores. Cualquier error lanzado con next(err)
 * o excepción no controlada en una ruta async (ver asyncHandler) termina aquí.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err);

  if (err.name === 'ValidationError') {
    return fail(res, 'Error de validación', 422, err.errors);
  }

  if (err.code === 11000) {
    return fail(res, 'Ya existe un registro con ese valor único.', 409);
  }

  return fail(res, err.message || 'Error interno del servidor', err.status || 500);
}

/**
 * Envuelve controladores async para no repetir try/catch en cada uno.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { errorHandler, asyncHandler };
