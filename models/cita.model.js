const mongoose = require('mongoose');

const citaSchema = new mongoose.Schema({
  pacienteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente', required: true },
  odontologoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario', // Asegúrate de que el modelo del odontólogo sea "Usuario"
    required: true
  },
  fecha: { type: String, required: true },
  hora: { type: String, required: true },   // ✅ nuevo campo
  motivo: { type: String, required: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Cita', citaSchema);
