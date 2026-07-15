const { Router } = require('express');
const { listUsers, updateUserRole } = require('./user.controller');
const { authRequired } = require('../../middlewares/auth.middleware');
const { requireRole } = require('../../middlewares/role.middleware');

const router = Router();

router.get('/', authRequired, requireRole('admin'), listUsers);
router.patch('/:id/role', authRequired, requireRole('admin'), updateUserRole);

module.exports = router;
