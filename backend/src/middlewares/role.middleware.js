const { fail } = require('../utils/apiResponse');

/**
 * Uso: router.post('/scan', authRequired, requireRole('control', 'admin'), handler)
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, 'No autenticado.', 401);
    if (!allowedRoles.includes(req.user.rol)) {
      return fail(res, 'No tienes permisos para esta acción.', 403);
    }
    next();
  };
}

module.exports = { requireRole };
