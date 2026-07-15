const User = require('./user.model');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-passwordHash');
  return ok(res, users);
});

/**
 * Solo un admin puede convertir a un usuario en 'control' (o 'admin').
 * Esto evita que cualquier comprador se autoasigne permisos de escaneo.
 */
const updateUserRole = asyncHandler(async (req, res) => {
  const { rol, eventosAsignados } = req.body;
  if (!['comprador', 'control', 'admin'].includes(rol)) {
    return fail(res, 'Rol inválido', 422);
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { rol, ...(eventosAsignados ? { eventosAsignados } : {}) },
    { new: true }
  ).select('-passwordHash');

  if (!user) return fail(res, 'Usuario no encontrado', 404);
  return ok(res, user, 'Rol actualizado');
});

module.exports = { listUsers, updateUserRole };
