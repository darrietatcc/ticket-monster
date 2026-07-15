const { Router } = require('express');
const { createOrder, getOrder } = require('./order.controller');
const { authRequired } = require('../../middlewares/auth.middleware');

const router = Router();

router.post('/', authRequired, createOrder);
router.get('/:id', authRequired, getOrder);

module.exports = router;
