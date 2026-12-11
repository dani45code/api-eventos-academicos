const MODALIDADES = ['PRESENCIAL', 'VIRTUAL'];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/;

const validarEvento = (body) => {
  const { titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo } = body;

  if (!titulo || !descripcion || !lugar_o_enlace || !fecha_evento || cupo_maximo === undefined || cupo_maximo === '') {
    return { error: 'titulo, descripcion, lugar_o_enlace, fecha_evento y cupo_maximo son obligatorios.' };
  }
  if (modalidad && !MODALIDADES.includes(modalidad)) {
    return { error: 'modalidad debe ser PRESENCIAL o VIRTUAL.' };
  }
  if (!FECHA_REGEX.test(fecha_evento) || isNaN(new Date(fecha_evento.replace(' ', 'T')))) {
    return { error: 'fecha_evento debe tener el formato YYYY-MM-DD HH:MM:SS.' };
  }
  const cupo = Number(cupo_maximo);
  if (!Number.isInteger(cupo) || cupo <= 0) {
    return { error: 'cupo_maximo debe ser un número entero mayor a 0.' };
  }

  return {
    datos: {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      modalidad: modalidad || 'PRESENCIAL',
      lugar_o_enlace: lugar_o_enlace.trim(),
      fecha_evento: fecha_evento.replace('T', ' '),
      cupo_maximo: cupo
    }
  };
};

module.exports = { validarEvento };