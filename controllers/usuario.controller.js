const Usuario = require('../models/usuario.model');
const bcrypt = require('bcryptjs');
const path = require('path');

// 🔹 Helper: construir URL pública de la foto
function construirUrlFoto(req, carpeta, filename) {
  if (!filename) return null;
  return `${req.protocol}://${req.get('host')}/uploads/${carpeta}/${filename}`;
}

// ✅ Obtener todos los usuarios (filtrable por rol)
exports.getUsuarios = async (req, res) => {
  try {
    const { rol } = req.query;
    const filtro = rol ? { rol } : {};
    const usuarios = await Usuario.find(filtro).select('-password');

    const usuariosConFoto = usuarios.map(u => ({
      ...u.toObject(),
      fotoUrl: u.foto
        ? `${req.protocol}://${req.get('host')}${u.foto}`
        : null
    }));

    res.json(usuariosConFoto);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener usuarios', error: err.message });
  }
};

// ✅ Obtener usuario por ID
exports.getUsuarioById = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select('-password');
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    res.json({
      ...usuario.toObject(),
      fotoUrl: usuario.foto
        ? `${req.protocol}://${req.get('host')}${usuario.foto}`
        : null
    });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener usuario', error: err.message });
  }
};

// ✅ Crear nuevo usuario genérico
exports.crearUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password, rol, especialidad, telefono } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ mensaje: 'Todos los campos obligatorios deben estar completos' });
    }

    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoUsuario = new Usuario({
      nombre,
      apellido,
      email,
      password: hashedPassword,
      rol,
      especialidad,
      telefono,
      foto: req.file ? `/uploads/usuarios/${req.file.filename}` : null
    });

    await nuevoUsuario.save();

    res.status(201).json({
      mensaje: 'Usuario creado correctamente',
      usuario: {
        ...nuevoUsuario.toObject(),
        fotoUrl: nuevoUsuario.foto
          ? construirUrlFoto(req, 'usuarios', path.basename(nuevoUsuario.foto))
          : null
      }
    });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al crear usuario', error: err.message });
  }
};

// ✅ Crear un odontólogo
exports.crearOdontologo = async (req, res) => {
  try {
    const { nombre, apellido, email, password, especialidad, telefono } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios' });
    }

    const existe = await Usuario.findOne({ email });
    if (existe) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoOdontologo = new Usuario({
      nombre,
      apellido,
      email,
      password: hashedPassword,
      rol: 'odontologo',
      especialidad,
      telefono,
      foto: req.file ? `/uploads/odontologos/${req.file.filename}` : null
    });

    await nuevoOdontologo.save();

    res.status(201).json({
      mensaje: 'Odontólogo creado correctamente',
      odontologo: {
        ...nuevoOdontologo.toObject(),
        fotoUrl: nuevoOdontologo.foto
          ? construirUrlFoto(req, 'odontologos', path.basename(nuevoOdontologo.foto))
          : null
      }
    });
  } catch (error) {
    console.error('❌ Error al registrar odontólogo:', error);
    res.status(500).json({ error: 'Error al registrar odontólogo' });
  }
};

// ✅ Editar odontólogo
exports.editarOdontologo = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, email, password, especialidad, telefono } = req.body;

    const odontologo = await Usuario.findById(id);
    if (!odontologo || odontologo.rol !== 'odontologo') {
      return res.status(404).json({ mensaje: 'Odontólogo no encontrado' });
    }

    odontologo.nombre = nombre || odontologo.nombre;
    odontologo.apellido = apellido || odontologo.apellido;
    odontologo.email = email || odontologo.email;
    odontologo.especialidad = especialidad || odontologo.especialidad;
    odontologo.telefono = telefono || odontologo.telefono;

    if (password) {
      odontologo.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      odontologo.foto = `/uploads/odontologos/${req.file.filename}`;
    }

    await odontologo.save();

    res.json({
      mensaje: 'Odontólogo actualizado correctamente',
      odontologo: {
        ...odontologo.toObject(),
        fotoUrl: odontologo.foto
          ? construirUrlFoto(req, 'odontologos', path.basename(odontologo.foto))
          : null
      }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar odontólogo', error: error.message });
  }
};

// ✅ Actualizar usuario genérico
exports.actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, email, rol, password, telefono } = req.body;

    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    usuario.nombre = nombre || usuario.nombre;
    usuario.apellido = apellido || usuario.apellido;
    usuario.email = email || usuario.email;
    usuario.rol = rol || usuario.rol;
    usuario.telefono = telefono || usuario.telefono;

    if (password) {
      usuario.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      usuario.foto = `/uploads/usuarios/${req.file.filename}`;
    }

    await usuario.save();

    res.json({
      mensaje: 'Usuario actualizado correctamente',
      usuario: {
        ...usuario.toObject(),
        fotoUrl: usuario.foto
          ? construirUrlFoto(req, 'usuarios', path.basename(usuario.foto))
          : null
      }
    });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al actualizar usuario', error: err.message });
  }
};

// ✅ Eliminar usuario
exports.eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByIdAndDelete(id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al eliminar usuario', error: err.message });
  }
};

// ✅ Obtener odontólogos
exports.obtenerOdontologos = async (req, res) => {
  try {
    const odontologos = await Usuario.find({ rol: 'odontologo' }).select('-password');
    const odontologosConFoto = odontologos.map(o => ({
      ...o.toObject(),
      fotoUrl: o.foto
        ? construirUrlFoto(req, 'odontologos', path.basename(o.foto))
        : null
    }));
    res.json(odontologosConFoto);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener odontólogos', details: error.message });
  }
};

// ✅ Eliminar odontólogo
exports.eliminarOdontologo = async (req, res) => {
  try {
    const odontologo = await Usuario.findByIdAndDelete(req.params.id);
    if (!odontologo) return res.status(404).json({ error: 'Odontólogo no encontrado' });
    res.json({ mensaje: 'Odontólogo eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar odontólogo', details: error.message });
  }
};
