const router = require('express').Router();
const controller = require('./catalog.controller');

router.get('/families', controller.listFamilies);
router.get('/products', controller.listProducts);
router.get('/products/:slugOrId', controller.getProduct);

module.exports = router;
