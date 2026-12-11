const authService = require('../services/auth.service');

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const register = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'nombre, email y password son obligatorios.' });
    }
    if (!emailValido(email)) {
      return res.status(400).json({ ok: false, mensaje: 'El email no tiene un formato válido.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
    }
    const usuario = await authService.registrar({ nombre, email, password });
    return res.status(201).json({ ok: true, mensaje: 'Usuario registrado.', data: usuario });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'email y password son obligatorios.' });
    }
    const resultado = await authService.login({ email, password });
    return res.json({ ok: true, mensaje: 'Autenticación exitosa.', ...resultado });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };