import pool from '../database.js';
import { ensureSchema } from './showcaseController.js';

export async function submitContactMessage(req, res) {
  try {
    const { nama, email, telepon = '', subjek = '', pesan } = req.body || {};
    if (!nama || !email || !pesan) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan pesan wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO pesan_kontak (nama, email, telepon, subjek, pesan, sudah_dibaca)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [
        String(nama).trim(),
        String(email).trim(),
        String(telepon).trim(),
        String(subjek).trim(),
        String(pesan).trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Terima kasih! Pesan Anda telah kami terima.',
      id: result.insertId,
    });
  } catch (err) {
    console.error('submitContactMessage error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengirim pesan. Silakan coba lagi.',
    });
  }
}

export async function listMessages(_req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT id, nama, email, telepon, subjek, pesan, sudah_dibaca, dibuat_pada
       FROM pesan_kontak
       ORDER BY sudah_dibaca ASC, dibuat_pada DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('listMessages error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat pesan masuk.' });
  }
}

export async function markMessageRead(req, res) {
  try {
    const { id } = req.params;
    const { sudah_dibaca = 1 } = req.body || {};
    const [result] = await pool.query(
      'UPDATE pesan_kontak SET sudah_dibaca = ? WHERE id = ?',
      [sudah_dibaca ? 1 : 0, Number(id)]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Pesan tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Status pesan diperbarui.' });
  } catch (err) {
    console.error('markMessageRead error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status pesan.' });
  }
}

export async function deleteMessage(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM pesan_kontak WHERE id = ?', [Number(id)]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Pesan tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Pesan berhasil dihapus.' });
  } catch (err) {
    console.error('deleteMessage error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus pesan.' });
  }
}

export async function getDashboardStats(_req, res) {
  try {
    await ensureSchema().catch(() => {});
    const [[fiturRow]] = await pool.query('SELECT COUNT(*) AS total FROM fitur_layanan');
    const [[galeriRow]] = await pool.query('SELECT COUNT(*) AS total FROM galeri_foto');
    const [[pesanRow]] = await pool.query('SELECT COUNT(*) AS total FROM pesan_kontak');
    const [[unreadRow]] = await pool.query(
      'SELECT COUNT(*) AS total FROM pesan_kontak WHERE sudah_dibaca = 0'
    );
    const [[tutorRow]] = await pool.query('SELECT COUNT(*) AS total FROM tutor_publik').catch(() => [[{ total: 0 }]]);
    const [[ulasanRow]] = await pool.query('SELECT COUNT(*) AS total FROM ulasan_siswa').catch(() => [[{ total: 0 }]]);

    const [recentMessages] = await pool.query(
      `SELECT id, nama, email, subjek, sudah_dibaca, dibuat_pada
       FROM pesan_kontak
       ORDER BY dibuat_pada DESC
       LIMIT 5`
    );

    return res.json({
      success: true,
      data: {
        totalFitur: Number(fiturRow.total),
        totalGaleri: Number(galeriRow.total),
        totalTutor: Number(tutorRow?.total || 0),
        totalUlasan: Number(ulasanRow?.total || 0),
        totalPesan: Number(pesanRow.total),
        pesanBelumDibaca: Number(unreadRow.total),
        recentMessages,
      },
    });
  } catch (err) {
    console.error('getDashboardStats error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat statistik dashboard.' });
  }
}
