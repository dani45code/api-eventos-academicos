const EventoModel = require('../models/evento.model');

const crearError = (mensaje, statusCode) => {
  const e = new Error(mensaje);
  e.statusCode = statusCode;
  return e;
};

const formatear = (e) => {
  const inscritos = Number(e.inscritos);
  return { ...e, inscritos, cupos_disponibles: e.cupo_maximo - inscritos };
};

const listar = async ({ page, limit, modalidad, search }) => {
  const { total, rows } = await EventoModel.listar({ page, limit, modalidad, search });
  return {
    data: rows.map(formatear),
    paginacion: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

const obtener = async (id) => {
  const evento = await EventoModel.obtenerPorId(id);
  if (!evento) throw crearError('El evento no existe.', 404);
  return formatear(evento);
};

const crear = async ({ organizadorId, bannerUrl, ...datos }) => {
  if (new Date(datos.fecha_evento.replace(' ', 'T')) <= new Date()) {
    throw crearError('La fecha del evento debe ser futura.', 400);
  }
  const id = await EventoModel.crear({ organizadorId, bannerUrl, ...datos });
  return obtener(id);
};

const actualizar = async (id, organizadorId, { bannerUrl, ...datos }) => {
  const evento = await obtener(id);
  if (evento.organizador_id !== organizadorId) {
    throw crearError('Solo el organizador del evento puede modificarlo.', 403);
  }
  if (datos.cupo_maximo < evento.inscritos) {
    throw crearError('El cupo no puede ser menor a los inscritos actuales.', 409);
  }
  await EventoModel.actualizar(id, { ...datos, bannerUrl });
  return obtener(id);
};

const eliminar = async (id, organizadorId) => {
  const evento = await obtener(id);
  if (evento.organizador_id !== organizadorId) {
    throw crearError('Solo el organizador del evento puede eliminarlo.', 403);
  }
  await EventoModel.eliminar(id);
};

module.exports = { listar, obtener, crear, actualizar, eliminar };