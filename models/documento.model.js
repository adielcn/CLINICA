// models/documento.model.js
const mongoose = require('mongoose');

const DocumentoSchema = new mongoose.Schema({
  pacienteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paciente',
    required: true
  },
  citaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cita',
    default: null
  },
  tipo: {
    type: String,
    default: ''
  },
  nombreArchivo: {
    type: String, // 👈 nombre original del archivo
    required: true
  },
  qrCodeUrl: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Documento', DocumentoSchema);
