// MySQL connection (XAMPP defaults: user root, empty password).
// You can change the values with environment variables if your setup is different.
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'recipe_sharing',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
