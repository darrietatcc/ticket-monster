/**
 * Formato estándar de respuesta para TODOS los endpoints.
 * Facilita que el api-client compartido (web y mobile) maneje las respuestas igual.
 */
function ok(res, data = null, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function fail(res, message = 'Error', status = 400, errors = null) {
  return res.status(status).json({ success: false, message, errors });
}

module.exports = { ok, fail };
