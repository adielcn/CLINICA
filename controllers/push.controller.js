// controllers/push.controller.js
const webpush = require('web-push');
const Subscription = require('../models/subscription.model');
const Paciente = require('../models/paciente.model');
const Usuario = require('../models/usuario.model');
require('dotenv').config();

// Configuración VAPID
webpush.setVapidDetails(
    process.env.VAPID_EMAIL,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

// 📌 Guardar/Actualizar suscripción
exports.subscribe = async (req, res) => {
    try {
        const { subscription, usuarioId } = req.body;

        if (!subscription || !usuarioId) {
            return res.status(400).json({ mensaje: 'Faltan datos de suscripción o usuarioId' });
        }

        const usuario = await Usuario.findById(usuarioId);
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }

        await Subscription.findOneAndUpdate(
            { endpoint: subscription.endpoint },
            {
                usuarioId: usuario._id,
                endpoint: subscription.endpoint,
                keys: subscription.keys,
                rol: usuario.rol
            },
            { upsert: true, new: true }
        );

        res.status(201).json({ mensaje: 'Suscripción guardada correctamente ✅' });

    } catch (error) {
        console.error('❌ Error al guardar la suscripción:', error.message);
        res.status(500).json({ mensaje: 'Error al procesar la suscripción' });
    }
};

// 📌 Enviar notificación a un paciente
exports.notify = async (req, res) => {
    const { pacienteId, title, body } = req.body;

    try {
        const paciente = await Paciente.findById(pacienteId).select('usuarioId');
        if (!paciente || !paciente.usuarioId) {
            return res.status(404).json({ mensaje: 'Paciente o usuario no encontrado' });
        }

        const subscriptions = await Subscription.find({ usuarioId: paciente.usuarioId });
        if (!subscriptions.length) {
            return res.json({ mensaje: 'Usuario sin suscripciones activas' });
        }

        const payload = JSON.stringify({
            title,
            body,
            icon: '/assets/img/logo.png',
            url: '/paciente/citas'
        });

        const results = subscriptions.map(sub =>
            webpush.sendNotification(sub, payload).catch(err => {
                if (err.statusCode === 410) {
                    Subscription.findByIdAndDelete(sub._id);
                }
                console.error('❌ Error al enviar push:', err.message);
            })
        );

        await Promise.all(results);
        res.json({ mensaje: `Notificación enviada a ${subscriptions.length} dispositivo(s)` });

    } catch (error) {
        console.error('❌ Error en notify:', error.message);
        res.status(500).json({ mensaje: 'Error al enviar la notificación' });
    }
};
// 📌 Notificación de prueba
exports.testNotify = async (_req, res) => {
  try {
    const subscriptions = await Subscription.find();

    if (subscriptions.length === 0) {
      return res.status(200).json({ mensaje: '⚠️ No hay suscripciones guardadas.' });
    }

    const payload = JSON.stringify({
      title: "🚀 Notificación de Prueba",
      body: "Si ves esto, tu Push funciona correctamente 🎉",
      icon: "/assets/img/logo.png",
      url: "/"
    });

    const promises = subscriptions.map(sub =>
      webpush.sendNotification(sub, payload).catch(error => {
        if (error.statusCode === 410) {
          Subscription.findByIdAndDelete(sub._id);
        }
        console.error("❌ Error al enviar push:", error.message);
      })
    );

    await Promise.all(promises);

    res.json({ mensaje: `Notificación de prueba enviada a ${subscriptions.length} dispositivo(s).` });
  } catch (error) {
    console.error("❌ Error en testNotify:", error.message);
    res.status(500).json({ mensaje: "Error al enviar notificación de prueba" });
  }
};