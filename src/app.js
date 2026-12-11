const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true, estado: 'activo' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/eventos', require('./routes/evento.routes'));
app.use('/api/inscripciones', require('./routes/inscripcion.routes'));
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada.' });
});

app.use(errorMiddleware);


module.exports = app;