const Paciente = require('../models/paciente.model');
const Usuario = require('../models/usuario.model');
const bcrypt = require('bcryptjs');

// 📌 Obtener total de pacientes
exports.getTotalPacientes = async (req, res) => {
  try {
    const total = await Paciente.countDocuments();
    res.json({ total });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener total de pacientes', error });
  }
};
// ✅ Obtener todos los pacientes
//
exports.getPacientes = async (_req, res) => {
  try {
    const pacientes = await Paciente.find().populate("usuarioId", "nombre email rol");
    res.json(pacientes);
  } catch (error) {
    console.error("❌ Error en getPacientes:", error);
    res.status(500).json({ mensaje: '❌ Error al obtener pacientes', error });
  }
};

//
// ✅ Obtener paciente por ID
//
exports.getPacientePorId = async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id).populate("usuarioId", "nombre email rol");
    if (!paciente) {
      return res.status(404).json({ mensaje: '⚠️ Paciente no encontrado' });
    }
    res.json(paciente);
  } catch (error) {
    console.error("❌ Error en getPacientePorId:", error);
    res.status(500).json({ mensaje: '❌ Error al obtener paciente', error });
  }
};

//
// ✅ Obtener paciente por ID de usuario (para login de pacientes)
//
exports.getPacientePorUsuario = async (req, res) => {
  try {
    const paciente = await Paciente.findOne({ usuarioId: req.params.usuarioId }).populate("usuarioId", "nombre email rol");
    if (!paciente) {
      return res.status(404).json({ mensaje: '⚠️ Paciente no encontrado para este usuario' });
    }
    res.json(paciente);
  } catch (error) {
    console.error("❌ Error en getPacientePorUsuario:", error);
    res.status(500).json({ mensaje: '❌ Error al obtener paciente por usuario', error });
  }
};

//
// ✅ Crear un nuevo paciente (con usuario vinculado)
//
exports.createPaciente = async (req, res) => {
  try {
    const { nombre, apellido, ci, direccion, telefono, email } = req.body;

    if (!nombre || !apellido || !ci || !email) {
      return res.status(400).json({ mensaje: '⚠️ Faltan campos obligatorios' });
    }

    // 1. Crear usuario primero
    const existeUsuario = await Usuario.findOne({ email });
    if (existeUsuario) {
      return res.status(400).json({ mensaje: '⚠️ El correo ya está registrado como usuario' });
    }

    const password = ci; // 👈 Se usa el CI como contraseña inicial
    const hash = await bcrypt.hash(password, 10);

    const nuevoUsuario = new Usuario({
      nombre: `${nombre} ${apellido}`,
      email,
      password: hash,
      rol: 'paciente'
    });

    await nuevoUsuario.save();

    // 2. Crear paciente vinculado al usuario
    const nuevoPaciente = new Paciente({
      nombre,
      apellido,
      ci,
      direccion,
      telefono,
      email,
      usuarioId: nuevoUsuario._id
    });

    await nuevoPaciente.save();

    res.status(201).json({
      mensaje: '✅ Paciente y usuario creados correctamente',
      paciente: nuevoPaciente,
      usuario: nuevoUsuario
    });

  } catch (error) {
    console.error("❌ Error en createPaciente:", error);

    if (error.code === 11000) {
      const campo = Object.keys(error.keyValue)[0];
      return res.status(400).json({ mensaje: `⚠️ El ${campo} ya está registrado` });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: `⚠️ Error de validación: ${error.message}` });
    }

    res.status(400).json({ mensaje: '❌ Error al crear paciente', error });
  }
};

//
// ✅ Actualizar paciente
//
exports.updatePaciente = async (req, res) => {
  try {
    const pacienteActualizado = await Paciente.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!pacienteActualizado) {
      return res.status(404).json({ mensaje: '⚠️ Paciente no encontrado' });
    }

    res.json(pacienteActualizado);

  } catch (error) {
    console.error("❌ Error en updatePaciente:", error);

    if (error.code === 11000) {
      const campo = Object.keys(error.keyValue)[0];
      return res.status(400).json({ mensaje: `⚠️ El ${campo} ya está en uso` });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ mensaje: `⚠️ Error de validación: ${error.message}` });
    }

    res.status(400).json({ mensaje: '❌ Error al actualizar paciente', error });
  }
};

//
// ✅ Eliminar paciente
//
exports.deletePaciente = async (req, res) => {
  try {
    const eliminado = await Paciente.findByIdAndDelete(req.params.id);

    if (!eliminado) {
      return res.status(404).json({ mensaje: '⚠️ Paciente no encontrado para eliminar' });
    }

    // 🔹 Opcional: eliminar también el usuario asociado
    await Usuario.findByIdAndDelete(eliminado.usuarioId);

    res.json({ mensaje: '🗑️ Paciente y usuario eliminado correctamente' });

  } catch (error) {
    console.error("❌ Error en deletePaciente:", error);
    res.status(500).json({ mensaje: '❌ Error al eliminar paciente', error });
  }
};
