import pool, { getDatabaseErrorHint } from '../database.js';
import { getLocalPublicReviews, getLocalPublicTutors } from './showcaseController.js';

const ALLOWED_KEYS = new Set([
  'umum',
  'tema',
  'header',
  'hero',
  'tombol',
  'tentang',
  'visi_misi',
  'statistik',
  'logo_klien',
  'program',
  'keunggulan',
  'tutor_ulasan',
  'galeri',
  'cta',
  'kontak',
  'footer',
  'kode_landing',
]);

async function loadAllSettings() {
  const [rows] = await pool.query('SELECT kunci, nilai FROM pengaturan_situs');
  const result = {};
  for (const row of rows) {
    try {
      result[row.kunci] = JSON.parse(row.nilai);
    } catch {
      result[row.kunci] = row.nilai;
    }
  }
  return result;
}

export async function getPublicSiteData(_req, res) {
  try {
    const settings = await loadAllSettings();
    const [fitur] = await pool.query(
      `SELECT id, judul, deskripsi, ikon, kategori, warna_badge, urutan, status_aktif
       FROM fitur_layanan
       WHERE status_aktif = 1
       ORDER BY urutan ASC, id ASC`
    );
    const [galeri] = await pool.query(
      `SELECT id, judul, kategori, deskripsi, url_gambar, urutan, status_aktif
       FROM galeri_foto
       WHERE status_aktif = 1
       ORDER BY urutan ASC, id DESC`
    );
    const [tutors, reviewData] = await Promise.all([
      getLocalPublicTutors().catch(() => []),
      getLocalPublicReviews().catch(() => ({ reviews: [], total: 0, average_rating: 0 })),
    ]);

    return res.json({
      success: true,
      data: {
        settings,
        fitur,
        galeri,
        tutors,
        reviews: reviewData.reviews,
        reviewStats: {
          total: reviewData.total,
          average_rating: reviewData.average_rating,
        },
      },
    });
  } catch (err) {
    console.error('getPublicSiteData error:', err?.code ? `${err.code}: ${err.sqlMessage || err.message}` : err);
    const hint = getDatabaseErrorHint(err);
    if (hint) console.error(`[EduA API] ${hint}`);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data website.',
    });
  }
}

export async function getAdminSettings(_req, res) {
  try {
    const settings = await loadAllSettings();
    return res.json({ success: true, data: settings });
  } catch (err) {
    console.error('getAdminSettings error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat pengaturan situs.',
    });
  }
}

export async function updateSettingByKey(req, res) {
  try {
    const { key } = req.params;
    if (!ALLOWED_KEYS.has(key)) {
      return res.status(400).json({
        success: false,
        message: `Kunci pengaturan '${key}' tidak valid.`,
      });
    }

    const payload = req.body;
    if (payload === undefined || payload === null || typeof payload !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Data pengaturan harus berupa objek JSON.',
      });
    }

    const jsonValue = JSON.stringify(payload);
    await pool.query(
      `INSERT INTO pengaturan_situs (kunci, nilai)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [key, jsonValue]
    );

    return res.json({
      success: true,
      message: 'Pengaturan berhasil disimpan.',
      key,
      data: payload,
    });
  } catch (err) {
    console.error('updateSettingByKey error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan pengaturan.',
    });
  }
}

export async function uploadSingleImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada file gambar yang diunggah.',
      });
    }
    const url = `/static/uploads/${req.file.filename}`;
    return res.json({
      success: true,
      message: 'Gambar berhasil diunggah.',
      url,
      filename: req.file.filename,
    });
  } catch (err) {
    console.error('uploadSingleImage error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengunggah gambar.',
    });
  }
}
