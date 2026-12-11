const errorMiddleware = (err, req, res, next) => {
  console.error('[ERROR BACKEND]:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ ok: false, mensaje: 'Archivo demasiado grande.' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ ok: false, mensaje: 'Registro duplicado.' });
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ ok: false, mensaje: err.message || 'Error interno del servidor.' });
};

module.exports = errorMiddleware;