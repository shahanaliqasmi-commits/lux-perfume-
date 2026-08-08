const router = require('express').Router();
const controller = require('./cart.controller');

router.get('/', controller.getCart);
router.post('/items', controller.addItem);
router.patch('/items/:productId', controller.updateItem);
router.delete('/items/:productId', controller.removeItem);
router.delete('/', controller.clearCart);

module.exports = router;
