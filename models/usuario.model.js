const mongoose = require('mongoose');

const UsuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    apellido: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/.+@.+\..+/, 'El correo no es válido']
    },
    password: {
      type: String,
      required: true,
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
    },
    rol: {
      type: String,
      enum: ['admin', 'odontologo', 'paciente', 'recepcionista'],
      required: true
    },
    // 📌 Solo aplica para odontólogos
    especialidad: {
      type: String,
      default: ''
    },
    telefono: {
      type: String,
      default: '',
      match: [/^[0-9+\-\s]*$/, 'Número de teléfono inválido']
    },
    foto: {
      type: String, // ruta relativa del archivo subido (ej: /uploads/odontologos/123.png)
      default: null
    }
  },
  { timestamps: true }
);

// 📌 Índices recomendados
//UsuarioSchema.index({ email: 1 });
UsuarioSchema.index({ rol: 1 });

module.exports = mongoose.model('Usuario', UsuarioSchema);
