const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Tes koneksi ketika pertama kali jalan
pool.getConnection()
  .then(async (conn) => {
    console.log("Koneksi ke MySQL DB berhasil!");
    // Auto-create table to prevent errors if notes.sql was not imported properly
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        judul VARCHAR(255) NOT NULL,
        isi TEXT NOT NULL,
        tanggal_dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await conn.query(createTableQuery);
    console.log("Tabel 'notes' diverifikasi/dibuat.");
    conn.release();
  })
  .catch(err => {
    console.error("Gagal konek ke DB, pastikan MySQL nyala dan .env benar:", err.message);
  });

module.exports = pool;
