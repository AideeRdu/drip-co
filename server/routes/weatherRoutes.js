const router = require('express').Router();
const ctrl = require('../controllers/weatherController');
const { asyncHandler } = require('../utils/HttpError');

router.get('/', asyncHandler(ctrl.current));

module.exports = router;
