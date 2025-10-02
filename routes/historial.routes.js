const express = require('express');
const router = express.Router();
const historialCtrl = require('../controllers/historial.controller');

/* ==========================
   🔹 RUTAS DE HISTORIAL CLÍNICO
========================== */

// 📌 Obtener TODOS los historiales (solo admin o para debug)
router.get('/', historialCtrl.getHistoriales);

// 📌 Obtener historial por paciente
router.get('/:pacienteId', historialCtrl.getHistorialPorPaciente);

// 📌 Crear nueva entrada
router.post('/', historialCtrl.crearEntrada);

// 📌 Actualizar entrada por ID
router.put('/:id', historialCtrl.actualizarEntrada);

// 📌 Eliminar entrada por ID
router.delete('/:id', historialCtrl.eliminarEntrada);

module.exports = router;
