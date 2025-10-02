const express = require('express');
const router = express.Router();
const controller = require('../controllers/pacientes.controller');

// 🔹 Total de pacientes
router.get('/total', controller.getTotalPacientes);

// Obtener todos los pacientes
router.get('/', controller.getPacientes);

// Obtener paciente por ID
router.get('/:id', controller.getPacientePorId);

// 🔹 Obtener paciente por usuarioId (cuando el paciente está logueado)
router.get('/usuario/:usuarioId', controller.getPacientePorUsuario);

// Crear nuevo paciente
router.post('/', controller.createPaciente);

// Actualizar paciente existente
router.put('/:id', controller.updatePaciente);

// Eliminar paciente
router.delete('/:id', controller.deletePaciente);

module.exports = router;
