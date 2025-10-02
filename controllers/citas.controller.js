const Cita = require('../models/cita.model');

// 📌 Obtener todas las citas (admin)
exports.getCitas = async (req, res) => {
  try {
    const citas = await Cita.find()
      .populate('pacienteId', 'nombre apellido')
      .populate('odontologoId', 'nombre apellido');
    res.json(citas);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener las citas', error: err.message });
  }
};

// 📌 Obtener una cita por ID
exports.getCitaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const cita = await Cita.findById(id)
      .populate('pacienteId', 'nombre apellido')
      .populate('odontologoId', 'nombre apellido');

    if (!cita) {
      return res.status(404).json({ mensaje: 'Cita no encontrada' });
    }

    res.json(cita);
  } catch (error) {
    console.error('❌ Error al obtener cita:', error);
    res.status(500).json({ mensaje: 'Error al obtener cita', error: error.message });
  }
};

// 📌 Obtener citas por paciente
exports.getCitasPorPaciente = async (req, res) => {
  try {
    const { pacienteId } = req.params;
    if (!pacienteId) {
      return res.status(400).json({ mensaje: 'El ID de paciente es requerido' });
    }

    const citas = await Cita.find({ pacienteId })
      .populate('odontologoId', 'nombre apellido')
      .sort({ fecha: 1 });

    const citasConNombre = citas.map(c => ({
      _id: c._id,
      fecha: c.fecha,
      hora: c.hora,
      motivo: c.motivo,
      odontologoId: c.odontologoId?._id || null,
      odontologoNombre: c.odontologoId
        ? `${c.odontologoId.nombre} ${c.odontologoId.apellido || ''}`.trim()
        : 'Sin asignar',
      pacienteId: c.pacienteId
    }));

    res.json(citasConNombre);
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al obtener las citas del paciente', error: err.message });
  }
};

// 📌 Crear nueva cita
exports.crearCita = async (req, res) => {
  try {
    const { pacienteId, odontologoId, fecha, hora, motivo } = req.body;

    if (!pacienteId || !odontologoId || !fecha || !hora || !motivo) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const citaExistente = await Cita.findOne({ odontologoId, fecha, hora });
    if (citaExistente) {
      return res.status(400).json({ error: 'La hora ya está ocupada para este odontólogo.' });
    }

    const nuevaCita = new Cita({ pacienteId, odontologoId, fecha, hora, motivo });
    await nuevaCita.save();
    res.json(nuevaCita);
  } catch (error) {
    console.error('❌ Error al crear cita:', error);
    res.status(500).json({ error: 'Error al crear cita' });
  }
};

// 📌 Actualizar cita existente
exports.actualizarCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { pacienteId, odontologoId, fecha, hora, motivo } = req.body;

    if (!pacienteId || !odontologoId || !fecha || !hora || !motivo) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const citaExistente = await Cita.findOne({
      odontologoId, fecha, hora, _id: { $ne: id }
    });
    if (citaExistente) {
      return res.status(400).json({ error: 'La hora ya está ocupada para este odontólogo.' });
    }

    const citaActualizada = await Cita.findByIdAndUpdate(
      id,
      { pacienteId, odontologoId, fecha, hora, motivo },
      { new: true }
    )
      .populate('pacienteId', 'nombre apellido')
      .populate('odontologoId', 'nombre apellido');

    if (!citaActualizada) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }

    res.json(citaActualizada);
  } catch (error) {
    console.error('❌ Error al actualizar cita:', error);
    res.status(500).json({ error: 'Error al actualizar cita' });
  }
};

// 📌 Eliminar cita
exports.eliminarCita = async (req, res) => {
  try {
    await Cita.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Cita eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar cita' });
  }
};

// 📌 Verificar disponibilidad
exports.verificarDisponibilidad = async (req, res) => {
  try {
    const { odontologoId, fecha, hora } = req.query;
    if (!odontologoId || !fecha || !hora) {
      return res.status(400).json({ message: 'Faltan parámetros para verificar disponibilidad' });
    }

    const citaExistente = await Cita.findOne({ odontologoId, fecha, hora });
    if (citaExistente) {
      return res.json({ disponible: false, message: 'La hora ya está ocupada' });
    }

    res.json({ disponible: true, message: 'La hora está disponible' });
  } catch (error) {
    res.status(500).json({ message: 'Error al verificar disponibilidad', error });
  }
};

// 📌 NUEVO: Obtener citas por odontólogo y fecha (para los horarios disponibles)
exports.getCitasPorOdontologoYFecha = async (req, res) => {
  try {
    const { odontologoId, fecha } = req.query;

    if (!odontologoId || !fecha) {
      return res.status(400).json({ mensaje: 'Faltan parámetros odontologoId o fecha' });
    }

    const citas = await Cita.find({ odontologoId, fecha })
      .populate('pacienteId', 'nombre apellido')
      .populate('odontologoId', 'nombre apellido');

    res.json(citas);
  } catch (error) {
    console.error("❌ Error al obtener citas por odontólogo y fecha:", error);
    res.status(500).json({ mensaje: 'Error al obtener citas por odontólogo y fecha', error: error.message });
  }
};
