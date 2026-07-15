const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const { scanTicket } = require('./scan.controller');
const { authRequired } = require('../../middlewares/auth.middleware');
const { requireRole } = require('../../middlewares/role.middleware');

const router = Router();

// Limita intentos de escaneo para mitigar fuerza bruta sobre el token del QR
const scanLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', authRequired, requireRole('control', 'admin'), scanLimiter, scanTicket);

module.exports = router;
