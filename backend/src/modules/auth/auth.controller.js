const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const { ok, fail } = require('../../utils/apiResponse');
const { asyncHandler } = require('../../middlewares/error.middleware');

function generateToken(user) {
  return jwt.sign(
    { id: user._id, rol: user.rol, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

const register = asyncHandler(async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return fail(res, 'nombre, email y password son obligatorios', 422);
  }

  const existente = await User.findOne({ email: email.toLowerCase() });
  if (existente) return fail(res, 'Ya existe un usuario con ese email', 409);

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    nombre,
    email,
    passwordHash,
    rol: 'comprador', // el rol 'control'/'admin' solo lo asigna un admin, nunca el propio registro público
  });

  const token = generateToken(user);
  return ok(res, { user: user.toPublicJSON(), token }, 'Usuario registrado', 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, 'email y password son obligatorios', 422);

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return fail(res, 'Credenciales inválidas', 401);

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return fail(res, 'Credenciales inválidas', 401);

  const token = generateToken(user);
  return ok(res, { user: user.toPublicJSON(), token }, 'Login exitoso');
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 'Usuario no encontrado', 404);
  return ok(res, user.toPublicJSON());
});

module.exports = { register, login, me };
