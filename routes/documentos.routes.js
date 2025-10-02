const express = require('express'); 
const router = express.Router();
const multer = require('multer');
const path = require('path');
const documentoCtrl = require('../controllers/documento.controller');

// Configuración de Multer con validación para solo PDF
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;
  if (ext === '.pdf' && mime === 'application/pdf') {
    cb(null, true); // ✅ Aceptar archivo
  } else {
    cb(new Error('Solo se permiten archivos PDF')); // ❌ Rechazar archivo
  }
};

const upload = multer({ storage, fileFilter });

// ✅ Ruta POST para subir un documento (solo PDF)
router.post('/subir', (req, res, next) => {
  upload.single('archivo')(req, res, function (err) {
    if (err instanceof multer.MulterError || err) {
      return res.status(400).json({ mensaje: err.message });
    }
    next();
  });
}, documentoCtrl.subirDocumento);

// ✅ Ruta GET para listar todos los documentos
router.get('/', documentoCtrl.obtenerTodosLosDocumentos);

// ✅ Ruta GET para obtener documentos por paciente
router.get('/paciente/:pacienteId', documentoCtrl.obtenerDocumentosPorPaciente);

// ✅ Ruta GET para ver un archivo
router.get('/ver/:archivo', documentoCtrl.verDocumento);

// ✅ Ruta DELETE para eliminar un documento
router.delete('/:id', documentoCtrl.eliminarDocumento);

module.exports = router;
