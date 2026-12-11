require('dotenv').config();
const app = require('./src/app');
const { probarConexionDB } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

probarConexionDB()
  .then(() => app.listen(PORT, () => console.log(`API en puerto ${PORT}`)))
  .catch((err) => console.error('No se pudo conectar a MySQL:', err.message));