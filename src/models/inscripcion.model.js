const { pool } = require('../config/db');

const crearError = (mensaje, statusCode) => {
  const e = new Error(mensaje);
  e.statusCode = statusCode;
  return e;
};

// Transacción: bloquea el evento, verifica cupo y duplicado, e inscribe
const inscribirConCupo = async (eventoId, usuarioId) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [eventos] = await conn.query(
      'SELECT id, cupo_maximo, fecha_evento FROM eventos WHERE id = ? FOR UPDATE',
      [eventoId]
    );
    if (eventos.length === 0) throw crearError('El evento no existe.', 404);
    if (new Date(eventos[0].fecha_evento) <= new Date()) {
      throw crearError('El evento ya ocurrió, no se admiten inscripciones.', 400);
    }

    const [previas] = await conn.query(
      'SELECT id, estado FROM inscripciones WHERE evento_id = ? AND usuario_id = ?',
      [eventoId, usuarioId]
    );
    if (previas.length > 0 && previas[0].estado === 'INSCRITO') {
      throw crearError('Ya estás inscrito en este evento.', 409);
    }

    const [conteo] = await conn.query(
      "SELECT COUNT(*) AS inscritos FROM inscripciones WHERE evento_id = ? AND estado = 'INSCRITO'",
      [eventoId]
    );
    if (conteo[0].inscritos >= eventos[0].cupo_maximo) {
      throw crearError('El evento no tiene cupos disponibles.', 409);
    }

    let id;
    if (previas.length > 0) {
      id = previas[0].id;
      await conn.query(
        "UPDATE inscripciones SET estado = 'INSCRITO', fecha_inscripcion = NOW() WHERE id = ?",
        [id]
      );
    } else {
      const [res] = await conn.query(
        'INSERT INTO inscripciones (evento_id, usuario_id) VALUES (?, ?)',
        [eventoId, usuarioId]
      );
      id = res.insertId;
    }

    await conn.commit();
    return id;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const obtenerPorId = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, evento_id, usuario_id, estado FROM inscripciones WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const cancelar = async (id) => {
  await pool.query("UPDATE inscripciones SET estado = 'CANCELADO' WHERE id = ?", [id]);
};

const listarPorUsuario = async (usuarioId) => {
  const [rows] = await pool.query(
    `SELECT i.id, i.estado, i.fecha_inscripcion,
            e.id AS evento_id, e.titulo, e.modalidad, e.lugar_o_enlace, e.fecha_evento, e.banner_url
     FROM inscripciones i
     JOIN eventos e ON e.id = i.evento_id
     WHERE i.usuario_id = ?
     ORDER BY e.fecha_evento ASC`,
    [usuarioId]
  );
  return rows;
};

const listarAsistentes = async (eventoId) => {
  const [rows] = await pool.query(
    `SELECT i.id, u.nombre, u.email, i.fecha_inscripcion
     FROM inscripciones i
     JOIN usuarios u ON u.id = i.usuario_id
     WHERE i.evento_id = ? AND i.estado = 'INSCRITO'
     ORDER BY i.fecha_inscripcion ASC`,
    [eventoId]
  );
  return rows;
};

module.exports = { inscribirConCupo, obtenerPorId, cancelar, listarPorUsuario, listarAsistentes };