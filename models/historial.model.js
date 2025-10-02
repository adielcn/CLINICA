const mongoose = require('mongoose');

const historialSchema = new mongoose.Schema({
  pacienteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente', required: true },
  fecha: { type: Date, required: true },
  tratamiento: { type: String, required: true },
  nota: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Historial', historialSchema);
