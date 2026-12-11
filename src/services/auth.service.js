const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuario.model');

const crearError = (mensaje, statusCode) => {
  const e = new Error(mensaje);
  e.statusCode = statusCode;
  return e;
};

const registrar = async ({ nombre, email, password }) => {
  const existente = await UsuarioModel.buscarPorEmail(email);
  if (existente) throw crearError('El email ya está registrado.', 409);

  const passwordHash = await bcrypt.hash(password, 10);
  const id = await UsuarioModel.crearUsuario({ nombre, email, passwordHash, rol: 'ASISTENTE' });
  return { id, nombre, email, rol: 'ASISTENTE' };
};

const login = async ({ email, password }) => {
  const usuario = await UsuarioModel.buscarPorEmail(email);
  if (!usuario) throw crearError('Credenciales inválidas.', 401);

  const coincide = await bcrypt.compare(password, usuario.password_hash);
  if (!coincide) throw crearError('Credenciales inválidas.', 401);

  const token = jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  return { token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } };
};

module.exports = { registrar, login };