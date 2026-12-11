const { pool } = require('../config/db');

const SELECT_BASE = `
  SELECT e.id, e.titulo, e.descripcion, e.modalidad, e.lugar_o_enlace, e.fecha_evento,
         e.cupo_maximo, e.banner_url, e.organizador_id, u.nombre AS organizador,
         (SELECT COUNT(*) FROM inscripciones i
           WHERE i.evento_id = e.id AND i.estado = 'INSCRITO') AS inscritos
  FROM eventos e
  JOIN usuarios u ON u.id = e.organizador_id`;

const listar = async ({ page, limit, modalidad, search }) => {
  const condiciones = [];
  const params = [];
  if (modalidad) { condiciones.push('e.modalidad = ?'); params.push(modalidad); }
  if (search) { condiciones.push('e.titulo LIKE ?'); params.push(`%${search}%`); }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [conteo] = await pool.query(`SELECT COUNT(*) AS total FROM eventos e ${where}`, params);
  const [rows] = await pool.query(
    `${SELECT_BASE} ${where} ORDER BY e.fecha_evento ASC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );
  return { total: conteo[0].total, rows };
};

const obtenerPorId = async (id) => {
  const [rows] = await pool.query(`${SELECT_BASE} WHERE e.id = ?`, [id]);
  return rows[0] || null;
};

const crear = async ({ organizadorId, titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo, bannerUrl }) => {
  const [res] = await pool.query(
    `INSERT INTO eventos (organizador_id, titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo, banner_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [organizadorId, titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo, bannerUrl]
  );
  return res.insertId;
};

const actualizar = async (id, { titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo, bannerUrl }) => {
  await pool.query(
    `UPDATE eventos
     SET titulo = ?, descripcion = ?, modalidad = ?, lugar_o_enlace = ?, fecha_evento = ?,
         cupo_maximo = ?, banner_url = COALESCE(?, banner_url)
     WHERE id = ?`,
    [titulo, descripcion, modalidad, lugar_o_enlace, fecha_evento, cupo_maximo, bannerUrl, id]
  );
};

const eliminar = async (id) => {
  await pool.query('DELETE FROM eventos WHERE id = ?', [id]);
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };