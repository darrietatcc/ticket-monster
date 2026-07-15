const jwt = require('jsonwebtoken');
const { fail } = require('../utils/apiResponse');

/**
 * Verifica el JWT en el header Authorization: Bearer <token>
 * Adjunta req.user = { id, rol, email } si es válido.
 */
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return fail(res, 'No autenticado. Falta el token.', 401);
  }

  const token = header.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, rol, email }
    next();
  } catch (err) {
    return fail(res, 'Token inválido o expirado.', 401);
  }
}

module.exports = { authRequired };
