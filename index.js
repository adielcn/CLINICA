require('dotenv').config(); // 👈 primero, para cargar variables de entorno

const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// 💡 FORZAR CARGA DE MODELOS RELACIONADOS CON PUSH
require('./models/subscription.model'); 

const app = express();

// 👉 Servir archivos estáticos (ej: imágenes, PDFs, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// ==========================
// 📌 Importar Rutas
// ==========================
const pacientesRoutes = require('./routes/pacientes.routes');
const citasRoutes = require('./routes/citas.routes');
const historialRoutes = require('./routes/historial.routes'); 
const authRoutes = require('./routes/auth.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const documentosRoutes = require('./routes/documentos.routes');
const pushRoutes = require('./routes/push.routes'); // 👈 El router que Express ignora

// ==========================
// 📌 Middlewares globales
// ==========================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet()); // protección extra

// ⏳ Limitar peticiones por IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite
  message: "⚠️ Demasiadas peticiones desde esta IP. Intenta de nuevo más tarde."
});
app.use(limiter);

// 👉 Servir archivos estáticos (ej: imágenes, PDFs, etc.)
//app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================
// 📌 Definición de rutas
// ==========================
app.use('/api/auth', authRoutes);           // 👈 login/register
app.use('/api/pacientes', pacientesRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/historial', historialRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/documentos', documentosRoutes);
app.use('/api/push', pushRoutes); // 👈 Nueva ruta para push

// ==========================
// 📌 Manejo de errores 404
// ==========================
app.use((_req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

// ==========================
// 📌 Conexión a MongoDB y servidor
// ==========================
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI, {
  // Ya no es necesario poner useNewUrlParser o useUnifiedTopology
})
  .then(() => {
    console.log('✅ MongoDB conectado');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Error al conectar a MongoDB:', err.message);
    process.exit(1); // salir si falla la conexión
  });
