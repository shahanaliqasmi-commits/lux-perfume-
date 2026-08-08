const router = require('express').Router();
const controller = require('./admin.controller');
const { requireAdmin } = require('../../middleware/auth');

router.use(requireAdmin);
router.get('/dashboard', controller.dashboard);
router.get('/products', controller.products);
router.get('/products/:id', controller.product);
router.post('/products', controller.createProduct);
router.put('/products/:id', controller.updateProduct);
router.delete('/products/:id', controller.archiveProduct);
router.patch('/products/:id/stock', controller.adjustStock);
router.get('/orders', controller.orders);
router.patch('/orders/:id/status', controller.orderStatus);
router.get('/reviews', controller.reviews);
router.patch('/reviews/:id', controller.moderateReview);
router.delete('/reviews/:id', controller.deleteReview);
router.get('/messages', controller.messages);
router.patch('/messages/:id', controller.updateMessage);
router.get('/subscribers', controller.subscribers);

module.exports = router;
