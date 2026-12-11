const fs = require('fs');
const eventoService = require('../services/evento.service');
const { validarEvento } = require('../validators/evento.validator');

const borrarArchivo = (file) => {
  if (file) fs.unlink(file.path, () => {});
};

const leerId = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ ok: false, mensaje: 'El id debe ser un número entero positivo.' });
    return null;
  }
  return id;
};

const listar = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const { modalidad, search } = req.query;

    if (modalidad && !['PRESENCIAL', 'VIRTUAL'].includes(modalidad)) {
      return res.status(400).json({ ok: false, mensaje: 'modalidad debe ser PRESENCIAL o VIRTUAL.' });
    }
    const resultado = await eventoService.listar({ page, limit, modalidad, search });
    return res.json({ ok: true, ...resultado });
  } catch (error) {
    next(error);
  }
};

const obtener = async (req, res, next) => {
  try {
    const id = leerId(req, res);
    if (id === null) return;
    const evento = await eventoService.obtener(id);
    return res.json({ ok: true, data: evento });
  } catch (error) {
    next(error);
  }
};

const crear = async (req, res, next) => {
  try {
    const { error, datos } = validarEvento(req.body);
    if (error) {
      borrarArchivo(req.file);
      return res.status(400).json({ ok: false, mensaje: error });
    }
    const bannerUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const evento = await eventoService.crear({ ...datos, organizadorId: req.user.id, bannerUrl });
    return res.status(201).json({ ok: true, mensaje: 'Evento creado.', data: evento });
  } catch (error) {
    borrarArchivo(req.file);
    next(error);
  }
};

const actualizar = async (req, res, next) => {
  try {
    const id = leerId(req, res);
    if (id === null) { borrarArchivo(req.file); return; }
    const { error, datos } = validarEvento(req.body);
    if (error) {
      borrarArchivo(req.file);
      return res.status(400).json({ ok: false, mensaje: error });
    }
    const bannerUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const evento = await eventoService.actualizar(id, req.user.id, { ...datos, bannerUrl });
    return res.json({ ok: true, mensaje: 'Evento actualizado.', data: evento });
  } catch (error) {
    borrarArchivo(req.file);
    next(error);
  }
};

const eliminar = async (req, res, next) => {
  try {
    const id = leerId(req, res);
    if (id === null) return;
    await eventoService.eliminar(id, req.user.id);
    return res.json({ ok: true, mensaje: 'Evento eliminado.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };