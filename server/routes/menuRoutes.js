const router = require('express').Router();
const ctrl = require('../controllers/menuController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/HttpError');

// Public reads
router.get('/', optionalAuth, asyncHandler(ctrl.list));
router.get('/:id', asyncHandler(ctrl.getOne));

// Admin-only writes
router.post('/', requireAuth, requireAdmin, asyncHandler(ctrl.create));
router.put('/:id', requireAuth, requireAdmin, asyncHandler(ctrl.update));
router.delete('/:id', requireAuth, requireAdmin, asyncHandler(ctrl.remove));

module.exports = router;
