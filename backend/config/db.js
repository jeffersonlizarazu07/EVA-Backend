require('dotenv').config();
const knexLib = require('knex');

const knex = knexLib({
  client: 'mysql2',
  connection: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'sistema-encuestas',
    port: Number(process.env.MYSQL_PORT) || 3306
  },
  pool: {
    min: Number(process.env.DB_POOL_MIN) || 0,
    max: Number(process.env.DB_POOL_MAX) || 10
  },
  useNullAsDefault: true
});

// Probar conexión
(async () => {
  try {
    await knex.raw('SELECT 1 AS result');
    console.log(`Conectado a MySQL: ${process.env.MYSQL_DATABASE || 'sistema-encuestas'}`);
  } catch (error) {
    console.error('Error al conectar a MySQL:', error.message);
    process.exit(1);
  }
})();

module.exports = knex;