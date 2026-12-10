const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../utils/HttpError');

router.post('/register', asyncHandler(ctrl.register));
router.post('/login', asyncHandler(ctrl.login));
router.post('/logout', ctrl.logout);
// Returns { user: null } for visitors, so the page load doesn't log a 401.
router.get('/me', optionalAuth, asyncHandler(ctrl.me));

module.exports = router;
