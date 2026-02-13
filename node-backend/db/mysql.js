const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const {
  MYSQL_HOST = 'localhost',
  MYSQL_USER = 'root',
  MYSQL_PASSWORD = 'root',
  MYSQL_DATABASE = 'farmer_app',
} = process.env;

let pool;

async function initDb() {
  const connection = await mysql.createConnection({
    host: MYSQL_HOST,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    multipleStatements: true,
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\`;`);
  await connection.end();

  pool = mysql.createPool({
    host: MYSQL_HOST,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS test_form (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      crop VARCHAR(100) NOT NULL,
      location VARCHAR(100) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      notes TEXT
    );
  `);

  console.log('MySQL initialized and test_form table ready');
}

function getPool() {
  if (!pool) {
    throw new Error('MySQL pool not initialized. Call initDb() first.');
  }
  return pool;
}

module.exports = { initDb, getPool };
