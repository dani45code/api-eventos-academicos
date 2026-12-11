const { pool } = require('../config/db');

const buscarPorEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = ?',
    [email]
  );
  return rows[0] || null;
};

const crearUsuario = async ({ nombre, email, passwordHash, rol }) => {
  const [res] = await pool.query(
    'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
    [nombre, email, passwordHash, rol]
  );
  return res.insertId;
};

module.exports = { buscarPorEmail, crearUsuario };