const router = require('express').Router();
const controller = require('./order.controller');
const { requireAuth } = require('../../middleware/auth');

router.use(requireAuth);
router.post('/checkout', controller.checkout);
router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/:id/cancel', controller.cancel);

module.exports = router;
