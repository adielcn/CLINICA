const mongoose = require('mongoose');

const pacienteSchema = new mongoose.Schema({
  usuarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario', // 🔹 Relación con la colección Usuario
    required: true,
    unique: true // cada usuario solo puede tener un paciente
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  apellido: {
    type: String,
    required: [true, 'El apellido es obligatorio'],
    trim: true
  },
  ci: {
    type: String,
    required: [true, 'El CI es obligatorio'],
    unique: true,
    trim: true
  },
  telefono: {
    type: String,
    trim: true,
    match: [/^[0-9]{6,15}$/, 'El teléfono debe contener entre 6 y 15 dígitos']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    match: [/.+\@.+\..+/, 'Por favor ingrese un email válido']
  },
  direccion: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Paciente', pacienteSchema);
