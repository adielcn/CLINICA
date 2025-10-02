const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 📌 Asegurar que la carpeta "uploads/odontologos" exista
const uploadDir = path.join(__dirname, '../uploads/odontologos');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📂 Carpeta creada:', uploadDir);
}

// Configuración del almacenamiento
const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir); // carpeta donde se guardarán
  },
  filename: function (_req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
  }
});

// Filtro para permitir solo imágenes
const fileFilter = (_req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    console.error(`❌ Archivo rechazado: ${file.originalname}`);
    cb(new Error('❌ Solo se permiten imágenes (jpeg, jpg, png)'), false);
  }
};

// Configuración de Multer
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 📌 Máx 5 MB
});

module.exports = upload;
