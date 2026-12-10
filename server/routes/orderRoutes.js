const router = require('express').Router();
const ctrl = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/HttpError');

// Every order route needs a logged-in user.
router.use(requireAuth);

router.get('/', asyncHandler(ctrl.list));
router.get('/:id', asyncHandler(ctrl.getOne));
router.post('/', asyncHandler(ctrl.create));
router.put('/:id', asyncHandler(ctrl.update));
router.delete('/:id', asyncHandler(ctrl.remove));

module.exports = router;
