const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const usuarioController = require('../controllers/usuario.controller');

/* ==========================
   🔹 RUTAS DE ODONTÓLOGOS
========================== */
// Crear odontólogo con foto
router.post('/odontologos', upload.single('foto'), usuarioController.crearOdontologo);

// Obtener todos los odontólogos
router.get('/odontologos', usuarioController.obtenerOdontologos);

// Editar odontólogo (datos + foto)
router.put('/odontologos/:id', upload.single('foto'), usuarioController.editarOdontologo);

// Eliminar odontólogo
router.delete('/odontologos/:id', usuarioController.eliminarOdontologo);

/* ==========================
   🔹 RUTAS DE USUARIOS
========================== */
router.get('/', usuarioController.getUsuarios);
router.get('/:id', usuarioController.getUsuarioById);
router.post('/', upload.single('foto'), usuarioController.crearUsuario);
router.put('/:id', upload.single('foto'), usuarioController.actualizarUsuario);
router.delete('/:id', usuarioController.eliminarUsuario);

module.exports = router;
