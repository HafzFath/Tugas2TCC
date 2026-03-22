const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
// Melayani web frontend statik dari folder public
app.use(express.static(path.join(__dirname, 'public')));

// --------- REST API ENDPOINTS ---------- //

// Get all notes
app.get('/api/notes', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM notes ORDER BY tanggal_dibuat DESC');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal mengambil data catatan' });
  }
});

// Add new note
app.post('/api/notes', async (req, res) => {
  const { judul, isi } = req.body;
  if (!judul || !isi) return res.status(400).json({ error: 'Judul dan isi wajib diisi' });

  try {
    const [result] = await db.query('INSERT INTO notes (judul, isi) VALUES (?, ?)', [judul, isi]);
    res.status(201).json({ message: 'Catatan berhasil ditambahkan', id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menambahkan catatan' });
  }
});

// Update note
app.put('/api/notes/:id', async (req, res) => {
  const { id } = req.params;
  const { judul, isi } = req.body;

  if (!judul || !isi) return res.status(400).json({ error: 'Judul dan isi wajib diisi' });

  try {
    const [result] = await db.query('UPDATE notes SET judul = ?, isi = ? WHERE id = ?', [judul, isi, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Catatan tidak ditemukan' });
    res.json({ message: 'Catatan berhasil diperbarui' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal memperbarui catatan' });
  }
});

// Delete note
app.delete('/api/notes/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query('DELETE FROM notes WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Catatan tidak ditemukan' });
    res.json({ message: 'Catatan berhasil dihapus' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menghapus catatan' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server Node.js berjalan di http://localhost:${PORT}`);
});
