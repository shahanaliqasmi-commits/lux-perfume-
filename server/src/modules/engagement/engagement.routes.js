const router = require('express').Router();
const controller = require('./engagement.controller');
const { requireAuth } = require('../../middleware/auth');

router.get('/reviews', controller.reviews);
router.post('/reviews', requireAuth, controller.createReview);
router.post('/contact', controller.contact);
router.post('/newsletter', controller.subscribe);
router.get('/promotions', controller.promotions);

module.exports = router;
