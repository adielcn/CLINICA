const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/auth.controller');
const citasController = require('../controllers/citas.controller');

router.post('/register', authCtrl.register); // 👈 solo para crear admin
router.post('/login', authCtrl.login);
// 📌 Endpoints correctos
//router.post('/', citasController.crearCita);
//router.get('/', citasController.obtenerCitas);
//router.delete('/:id', citasController.eliminarCita);

module.exports = router;
