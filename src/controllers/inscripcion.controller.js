const inscripcionService = require('../services/inscripcion.service');

const entero = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const inscribir = async (req, res, next) => {
  try {
    const eventoId = entero(req.body.evento_id);
    if (!eventoId) {
      return res.status(400).json({ ok: false, mensaje: 'evento_id es obligatorio y debe ser un entero positivo.' });
    }
    const data = await inscripcionService.inscribir(eventoId, req.user.id);
    return res.status(201).json({ ok: true, mensaje: 'Inscripción registrada.', data });
  } catch (error) {
    next(error);
  }
};

const cancelar = async (req, res, next) => {
  try {
    const id = entero(req.params.id);
    if (!id) return res.status(400).json({ ok: false, mensaje: 'El id debe ser un entero positivo.' });
    await inscripcionService.cancelar(id, req.user.id);
    return res.json({ ok: true, mensaje: 'Inscripción cancelada.' });
  } catch (error) {
    next(error);
  }
};

const misInscripciones = async (req, res, next) => {
  try {
    const data = await inscripcionService.misInscripciones(req.user.id);
    return res.json({ ok: true, total: data.length, data });
  } catch (error) {
    next(error);
  }
};

const asistentesDeEvento = async (req, res, next) => {
  try {
    const eventoId = entero(req.params.id);
    if (!eventoId) return res.status(400).json({ ok: false, mensaje: 'El id debe ser un entero positivo.' });
    const data = await inscripcionService.asistentesDeEvento(eventoId, req.user.id);
    return res.json({ ok: true, total: data.length, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { inscribir, cancelar, misInscripciones, asistentesDeEvento };