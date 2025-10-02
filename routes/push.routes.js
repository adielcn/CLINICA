// routes/push.routes.js
const express = require('express');
const router = express.Router();
const pushController = require('../controllers/push.controller');

router.post('/subscribe', pushController.subscribe);
router.post('/notify', pushController.notify);

// ✅ Ruta de prueba
router.get('/test', pushController.testNotify);

module.exports = router;
