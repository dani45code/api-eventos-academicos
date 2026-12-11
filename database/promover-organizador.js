require('dotenv').config({ path: '.env.nube' });
const mysql = require('mysql2/promise');

const email = process.argv[2];
if (!email) {
  console.error('Uso: node database/promover-organizador.js correo@ejemplo.com');
  process.exit(1);
}

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'db_eventos_academicos',
    ssl: { minVersion: 'TLSv1.2' }
  });
  const [res] = await conn.query("UPDATE usuarios SET rol = 'ORGANIZADOR' WHERE email = ?", [email]);
  console.log(res.affectedRows ? 'Usuario promovido a ORGANIZADOR.' : 'No se encontró ese email.');
  await conn.end();
})().catch((err) => { console.error('Error:', err.message); process.exit(1); });