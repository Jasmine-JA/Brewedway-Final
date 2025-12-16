// src/lib/db.js
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '@dvpr0ject',
  database: 'brewedway_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;