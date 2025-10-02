const express = require('express');
const router = express.Router();
const citasCtrl = require('../controllers/citas.controller');

/* ==========================
   🔹 RUTAS DE CITAS MÉDICAS
========================== */

// 📌 Todas las citas (admin)
router.get('/', citasCtrl.getCitas);

// 📌 Citas por paciente (para panel del paciente)
router.get('/paciente/:pacienteId', citasCtrl.getCitasPorPaciente);

// 📌 Citas por odontólogo y fecha (para verificar horarios ocupados)
router.get('/filtro', citasCtrl.getCitasPorOdontologoYFecha);

// 📌 Verificar disponibilidad
router.get('/disponibilidad', citasCtrl.verificarDisponibilidad);

// 📌 Crear cita
router.post('/', citasCtrl.crearCita);

// 📌 Actualizar cita existente
router.put('/:id', citasCtrl.actualizarCita);

// 📌 Eliminar cita
router.delete('/:id', citasCtrl.eliminarCita);

// 📌 Obtener cita por ID (debe ir al final para no chocar con /filtro o /paciente)
router.get('/:id', citasCtrl.getCitaPorId);

module.exports = router;
