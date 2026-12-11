const InscripcionModel = require('../models/inscripcion.model');
const EventoModel = require('../models/evento.model');

const crearError = (mensaje, statusCode) => {
  const e = new Error(mensaje);
  e.statusCode = statusCode;
  return e;
};

const inscribir = async (eventoId, usuarioId) => {
  const id = await InscripcionModel.inscribirConCupo(eventoId, usuarioId);
  return { id, evento_id: eventoId, usuario_id: usuarioId, estado: 'INSCRITO' };
};

const cancelar = async (id, usuarioId) => {
  const inscripcion = await InscripcionModel.obtenerPorId(id);
  if (!inscripcion) throw crearError('La inscripción no existe.', 404);
  if (inscripcion.usuario_id !== usuarioId) {
    throw crearError('No puedes cancelar la inscripción de otra persona.', 403);
  }
  if (inscripcion.estado === 'CANCELADO') {
    throw crearError('La inscripción ya estaba cancelada.', 409);
  }
  await InscripcionModel.cancelar(id);
};

const misInscripciones = (usuarioId) => InscripcionModel.listarPorUsuario(usuarioId);

const asistentesDeEvento = async (eventoId, organizadorId) => {
  const evento = await EventoModel.obtenerPorId(eventoId);
  if (!evento) throw crearError('El evento no existe.', 404);
  if (evento.organizador_id !== organizadorId) {
    throw crearError('Solo el organizador del evento puede ver sus asistentes.', 403);
  }
  return InscripcionModel.listarAsistentes(eventoId);
};

module.exports = { inscribir, cancelar, misInscripciones, asistentesDeEvento };