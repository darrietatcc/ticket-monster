const { Router } = require('express');
const { register, login, me } = require('./auth.controller');
const { authRequired } = require('../../middlewares/auth.middleware');

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authRequired, me);

module.exports = router;
