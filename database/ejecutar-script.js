require('dotenv').config({ path: '.env.nube' });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: { minVersion: 'TLSv1.2' },
    multipleStatements: true
  });

  const sql = fs.readFileSync(path.join(__dirname, 'eventos_academicos.sql'), 'utf8');
  await conn.query(sql);

  const [tablas] = await conn.query('SHOW TABLES FROM db_eventos_academicos');
  console.log('Tablas creadas:', tablas.map((t) => Object.values(t)[0]));

  await conn.end();
})().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});