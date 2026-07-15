const { Router } = require('express');
const { listEvents, getEvent, createEvent, updateEvent } = require('./event.controller');
const { authRequired } = require('../../middlewares/auth.middleware');
const { requireRole } = require('../../middlewares/role.middleware');

const router = Router();

router.get('/', listEvents);
router.get('/:id', getEvent);
router.post('/', authRequired, requireRole('admin'), createEvent);
router.patch('/:id', authRequired, requireRole('admin'), updateEvent);

module.exports = router;
