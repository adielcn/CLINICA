const Documento = require('../models/documento.model');
const multer = require('multer');
const path = require('path');
const QRCode = require('qrcode');

// Configurar almacenamiento
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const nombre = Date.now() + '-' + file.originalname;
    cb(null, nombre);
  }
});

const upload = multer({ storage });

// Subir y generar QR
exports.subirDocumento = async (req, res) => {
  try {
    const { pacienteId, citaId, tipo } = req.body;
    const archivo = req.file;

    if (!archivo) {
      return res.status(400).json({ mensaje: 'No se envió ningún archivo.' });
    }

    // ✅ Validar que sea PDF
    const extension = path.extname(archivo.originalname).toLowerCase();
    if (extension !== '.pdf' || archivo.mimetype !== 'application/pdf') {
      return res.status(400).json({ mensaje: 'Solo se permiten archivos PDF.' });
    }

    const nombreArchivo = archivo.filename;
    const urlDocumento = `http://localhost:3000/uploads/${nombreArchivo}`;
    const qrCodeUrl = await QRCode.toDataURL(urlDocumento);

    const nuevo = new Documento({
      pacienteId,
      citaId,
      nombreArchivo: archivo.filename,
      tipo,
      qrCodeUrl,
      archivoUrl: urlDocumento
    });

    await nuevo.save();
    res.status(201).json(nuevo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'Error al subir documento', error: err.message });
  }
};

exports.obtenerTodosLosDocumentos = async (req, res) => {
  try {
    const docs = await Documento.find().sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener documentos', error: err.message });
  }
};

exports.obtenerDocumentosPorPaciente = async (req, res) => {
  const { pacienteId } = req.params;
  const docs = await Documento.find({ pacienteId })
    .populate('pacienteId', 'nombre apellido')  // ← esto traerá los datos del paciente
    .sort({ createdAt: -1 });
  res.json(docs);
};

exports.verDocumento = (req, res) => {
  const { archivo } = req.params;
  const filePath = path.join(__dirname, '../uploads/', archivo);
  res.sendFile(filePath);
};

exports.eliminarDocumento = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await Documento.findByIdAndDelete(id);
    if (!eliminado) return res.status(404).json({ mensaje: 'Documento no encontrado' });
    res.json({ mensaje: 'Documento eliminado' });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al eliminar documento', error: err.message });
  }
};
