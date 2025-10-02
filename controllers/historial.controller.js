const Historial = require('../models/historial.model');
const mongoose = require('mongoose');

// 📌 Obtener TODOS los historiales (Admin)
exports.getHistoriales = async (_req, res) => {
  try {
    const historiales = await Historial.find()
      .populate('pacienteId', 'nombre apellido ci')
      .sort({ fecha: -1 });
    res.json(historiales);
  } catch (error) {
    console.error('❌ Error en getHistoriales:', error);
    res.status(500).json({ mensaje: 'Error al obtener historiales' });
  }
};

// 📌 Obtener historial por paciente
exports.getHistorialPorPaciente = async (req, res) => {
  try {
    const { pacienteId } = req.params;

    if (!pacienteId) {
      return res.status(400).json({ mensaje: 'El ID del paciente es obligatorio' });
    }

    // Validar formato de ObjectId
    if (!mongoose.Types.ObjectId.isValid(pacienteId)) {
      return res.status(400).json({ mensaje: 'Formato de ID inválido' });
    }

    const historial = await Historial.find({ pacienteId })
      .populate('pacienteId', 'nombre apellido ci')
      .sort({ fecha: -1 });

    res.json(historial);
  } catch (error) {
    console.error('❌ Error en getHistorialPorPaciente:', error);
    res.status(500).json({ mensaje: 'Error al obtener historial' });
  }
};

// 📌 Crear nueva entrada
exports.crearEntrada = async (req, res) => {
  try {
    const { pacienteId, fecha, tratamiento, nota } = req.body;

    if (!pacienteId || !fecha || !tratamiento) {
      return res.status(400).json({ mensaje: 'Paciente, fecha y tratamiento son obligatorios' });
    }

    const entrada = new Historial({ pacienteId, fecha, tratamiento, nota });
    await entrada.save();

    // Popular paciente para que frontend ya reciba datos completos
    await entrada.populate('pacienteId', 'nombre apellido ci');

    res.status(201).json(entrada);
  } catch (error) {
    console.error('❌ Error al crear entrada de historial:', error);
    res.status(500).json({ mensaje: 'Error al guardar historial' });
  }
};

// 📌 Editar entrada
exports.actualizarEntrada = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, tratamiento, nota } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }

    const entrada = await Historial.findByIdAndUpdate(
      id,
      { fecha, tratamiento, nota },
      { new: true }
    ).populate('pacienteId', 'nombre apellido ci');

    if (!entrada) {
      return res.status(404).json({ mensaje: 'Entrada no encontrada' });
    }

    res.json(entrada);
  } catch (error) {
    console.error('❌ Error al actualizar historial:', error);
    res.status(500).json({ mensaje: 'Error al actualizar historial' });
  }
};

// 📌 Eliminar entrada
exports.eliminarEntrada = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }

    const eliminado = await Historial.findByIdAndDelete(id);

    if (!eliminado) {
      return res.status(404).json({ mensaje: 'Entrada no encontrada' });
    }

    res.json({ mensaje: 'Entrada eliminada correctamente' });
  } catch (error) {
    console.error('❌ Error al eliminar entrada:', error);
    res.status(500).json({ mensaje: 'Error al eliminar historial' });
  }
};
