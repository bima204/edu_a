import pool from '../database.js';

export async function listFeatures(_req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, judul, deskripsi, ikon, kategori, warna_badge, urutan, status_aktif, dibuat_pada, diperbarui_pada
       FROM fitur_layanan
       ORDER BY urutan ASC, id ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('listFeatures error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar fitur.' });
  }
}

export async function createFeature(req, res) {
  try {
    const {
      judul,
      deskripsi,
      ikon = 'CheckCircle2',
      kategori = 'Fitur',
      warna_badge = '#1d4ed8',
      urutan = 0,
      status_aktif = 1,
    } = req.body || {};

    if (!judul || !deskripsi) {
      return res.status(400).json({
        success: false,
        message: 'Judul dan deskripsi fitur wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO fitur_layanan (judul, deskripsi, ikon, kategori, warna_badge, urutan, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(judul).trim(),
        String(deskripsi).trim(),
        String(ikon).trim(),
        String(kategori).trim(),
        String(warna_badge).trim(),
        Number(urutan) || 0,
        status_aktif ? 1 : 0,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM fitur_layanan WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Fitur berhasil ditambahkan.',
      data: rows[0],
    });
  } catch (err) {
    console.error('createFeature error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan fitur.' });
  }
}

export async function updateFeature(req, res) {
  try {
    const { id } = req.params;
    const {
      judul,
      deskripsi,
      ikon = 'CheckCircle2',
      kategori = 'Fitur',
      warna_badge = '#1d4ed8',
      urutan = 0,
      status_aktif = 1,
    } = req.body || {};

    if (!judul || !deskripsi) {
      return res.status(400).json({
        success: false,
        message: 'Judul dan deskripsi fitur wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `UPDATE fitur_layanan
       SET judul = ?, deskripsi = ?, ikon = ?, kategori = ?, warna_badge = ?, urutan = ?, status_aktif = ?
       WHERE id = ?`,
      [
        String(judul).trim(),
        String(deskripsi).trim(),
        String(ikon).trim(),
        String(kategori).trim(),
        String(warna_badge).trim(),
        Number(urutan) || 0,
        status_aktif ? 1 : 0,
        Number(id),
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Fitur tidak ditemukan.' });
    }

    const [rows] = await pool.query('SELECT * FROM fitur_layanan WHERE id = ?', [Number(id)]);
    return res.json({
      success: true,
      message: 'Fitur berhasil diperbarui.',
      data: rows[0],
    });
  } catch (err) {
    console.error('updateFeature error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui fitur.' });
  }
}

export async function deleteFeature(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM fitur_layanan WHERE id = ?', [Number(id)]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Fitur tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Fitur berhasil dihapus.' });
  } catch (err) {
    console.error('deleteFeature error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus fitur.' });
  }
}
