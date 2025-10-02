// models/subscription.model.js
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    usuarioId: { // A quién pertenece la suscripción (Usuario logueado)
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario', 
        required: true
    },
    endpoint: { // URL única del navegador
        type: String,
        required: true,
        unique: true
    },
    keys: { // Claves de cifrado
        p256dh: { type: String, required: true },
        auth: { type: String, required: true }
    },
    rol: { // Rol del usuario al momento de suscribirse
        type: String,
        enum: ['admin', 'odontologo', 'paciente', 'recepcionista'],
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Subscription', subscriptionSchema);