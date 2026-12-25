import fs from 'fs';
import path from 'path';
import pool from '../database.js';
import { UPLOAD_DIR } from '../middleware/uploadImage.js';

export async function listGallery(_req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, judul, kategori, deskripsi, url_gambar, urutan, status_aktif, dibuat_pada
       FROM galeri_foto
       ORDER BY urutan ASC, id DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('listGallery error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat galeri foto.' });
  }
}

export async function createGalleryItem(req, res) {
  try {
    const {
      judul,
      kategori = 'Kegiatan',
      deskripsi = '',
      url_gambar,
      urutan = 0,
      status_aktif = 1,
    } = req.body || {};

    const finalUrl = req.file ? `/static/uploads/${req.file.filename}` : (url_gambar || '').trim();
    if (!judul || !finalUrl) {
      return res.status(400).json({
        success: false,
        message: 'Judul dan foto wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO galeri_foto (judul, kategori, deskripsi, url_gambar, urutan, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        String(judul).trim(),
        String(kategori).trim(),
        String(deskripsi).trim(),
        finalUrl,
        Number(urutan) || 0,
        status_aktif === '0' || status_aktif === 0 || status_aktif === false ? 0 : 1,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM galeri_foto WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Foto galeri berhasil ditambahkan.',
      data: rows[0],
    });
  } catch (err) {
    console.error('createGalleryItem error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan foto galeri.' });
  }
}

export async function updateGalleryItem(req, res) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT * FROM galeri_foto WHERE id = ?', [Number(id)]);
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
    }
    const existing = existingRows[0];

    const { judul, kategori, deskripsi, url_gambar, urutan, status_aktif } = req.body || {};
    const finalUrl = req.file
      ? `/static/uploads/${req.file.filename}`
      : url_gambar
      ? String(url_gambar).trim()
      : existing.url_gambar;

    await pool.query(
      `UPDATE galeri_foto
       SET judul = ?, kategori = ?, deskripsi = ?, url_gambar = ?, urutan = ?, status_aktif = ?
       WHERE id = ?`,
      [
        judul !== undefined ? String(judul).trim() : existing.judul,
        kategori !== undefined ? String(kategori).trim() : existing.kategori,
        deskripsi !== undefined ? String(deskripsi).trim() : existing.deskripsi,
        finalUrl,
        urutan !== undefined ? Number(urutan) || 0 : existing.urutan,
        status_aktif !== undefined
          ? status_aktif === '0' || status_aktif === 0 || status_aktif === false
            ? 0
            : 1
          : existing.status_aktif,
        Number(id),
      ]
    );

    const [rows] = await pool.query('SELECT * FROM galeri_foto WHERE id = ?', [Number(id)]);
    return res.json({
      success: true,
      message: 'Foto galeri berhasil diperbarui.',
      data: rows[0],
    });
  } catch (err) {
    console.error('updateGalleryItem error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui foto galeri.' });
  }
}

export async function deleteGalleryItem(req, res) {
  try {
    const { id } = req.params;
    const [existingRows] = await pool.query('SELECT url_gambar FROM galeri_foto WHERE id = ?', [Number(id)]);
    if (existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
    }

    const url = existingRows[0].url_gambar || '';
    await pool.query('DELETE FROM galeri_foto WHERE id = ?', [Number(id)]);

    if (url.startsWith('/static/uploads/')) {
      const filename = path.basename(url);
      const filePath = path.join(UPLOAD_DIR, filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
      }
    }

    return res.json({ success: true, message: 'Foto galeri berhasil dihapus.' });
  } catch (err) {
    console.error('deleteGalleryItem error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus foto galeri.' });
  }
}
