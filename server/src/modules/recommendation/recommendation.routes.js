const router = require('express').Router();
const controller = require('./recommendation.controller');
router.post('/', controller.recommend);
module.exports = router;
