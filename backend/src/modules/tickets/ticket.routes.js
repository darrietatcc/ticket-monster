const { Router } = require('express');
const { getMyTickets, getTicketById, getTicketQr } = require('./ticket.controller');
const { authRequired } = require('../../middlewares/auth.middleware');

const router = Router();

router.get('/mine', authRequired, getMyTickets);
router.get('/:id', authRequired, getTicketById);
router.get('/:id/qr', authRequired, getTicketQr);

module.exports = router;
