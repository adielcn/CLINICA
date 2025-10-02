const Usuario = require('../models/usuario.model');
const Paciente = require('../models/paciente.model'); // 👈 Importar modelo Paciente
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Registro
exports.register = async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  try {
    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    }

    const hash = await bcrypt.hash(password, 10);
    const nuevoUsuario = new Usuario({
      nombre,
      email,
      password: hash,
      rol: rol || 'paciente'
    });

    await nuevoUsuario.save();

    // 📌 Si el rol es paciente, también crear documento en Paciente
    if (nuevoUsuario.rol === 'paciente') {
      const nuevoPaciente = new Paciente({
        nombre,
        apellido: '', // lo llenas después en la ficha
        ci: '',
        usuarioId: nuevoUsuario._id
      });
      await nuevoPaciente.save();
    }

    res.status(201).json({
      mensaje: 'Usuario creado',
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol
      }
    });
  } catch (error) {
    console.error("❌ Error en register:", error);
    res.status(500).json({ mensaje: 'Error al registrar usuario' });
  }
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const usuario = await Usuario.findOne({ email });

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    const esValido = await bcrypt.compare(password, usuario.password);
    if (!esValido) {
      return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
    }

    // Generar token
    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // 👉 Buscar paciente asociado si es rol "paciente"
    let paciente = null;
    if (usuario.rol === 'paciente') {
      paciente = await Paciente.findOne({ usuarioId: usuario._id });
    }

    res.json({
      token,
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      },
      paciente: paciente ? {
        _id: paciente._id,
        nombre: paciente.nombre,
        apellido: paciente.apellido,
        ci: paciente.ci,
        telefono: paciente.telefono,
        email: paciente.email,
        direccion: paciente.direccion
      } : null
    });
  } catch (error) {
    console.error("❌ Error en login:", error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
};
