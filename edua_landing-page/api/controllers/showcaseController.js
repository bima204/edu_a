import pool from '../database.js';

const TUTOR_SEED = [
  {
    nip: 'TUT-BDG-001',
    nama_lengkap: 'Kak Raka Pratama',
    status_kepegawaian: 'tetap',
    cabang_nama: 'EduA Bandung Pusat',
    total_mengajar: 124,
    urutan: 1,
  },
  {
    nip: 'TUT-BDG-002',
    nama_lengkap: 'Kak Sinta Dewi',
    status_kepegawaian: 'tetap',
    cabang_nama: 'EduA Bandung Pusat',
    total_mengajar: 98,
    urutan: 2,
  },
  {
    nip: 'TUT-BDG-003',
    nama_lengkap: 'Kak Alya Rahmawati',
    status_kepegawaian: 'tetap',
    cabang_nama: 'EduA Bandung Pusat',
    total_mengajar: 112,
    urutan: 3,
  },
  {
    nip: 'TUT-CMH-001',
    nama_lengkap: 'Kak Dimas Wijaya',
    status_kepegawaian: 'kontrak',
    cabang_nama: 'EduA Cabang Cimahi',
    total_mengajar: 76,
    urutan: 4,
  },
  {
    nip: 'TUT-CMH-002',
    nama_lengkap: 'Kak Tania Saputri',
    status_kepegawaian: 'tetap',
    cabang_nama: 'EduA Cabang Cimahi',
    total_mengajar: 89,
    urutan: 5,
  },
  {
    nip: 'TUT-DPK-001',
    nama_lengkap: 'Kak Fajar Nugroho',
    status_kepegawaian: 'tidak_tetap',
    cabang_nama: 'EduA Cabang Depok',
    total_mengajar: 54,
    urutan: 6,
  },
  {
    nip: 'TUT-BDG-004',
    nama_lengkap: 'Kak Nabila Putri',
    status_kepegawaian: 'kontrak',
    cabang_nama: 'EduA Bandung Pusat',
    total_mengajar: 67,
    urutan: 7,
  },
  {
    nip: 'TUT-BKS-001',
    nama_lengkap: 'Kak Reza Mahendra',
    status_kepegawaian: 'tidak_tetap',
    cabang_nama: 'EduA Cabang Bekasi',
    total_mengajar: 48,
    urutan: 8,
  },
];

const REVIEW_SEED = [
  {
    rating: 5,
    komentar:
      'Penjelasan Kak Raka tentang fungsi kuadrat akhirnya bikin aku paham, bukan cuma hafal rumus. Nilai ulangan Matematika ku naik dari 72 jadi 88.',
    nama_siswa: 'Nadia Kusuma',
    jenjang_siswa: 'SMA / SMK',
    nama_tutor: 'Kak Raka Pratama',
    dibuat_pada: '2026-12-18 09:15:00',
  },
  {
    rating: 5,
    komentar:
      'Kelas Bahasa Inggris-nya seru dan nggak kaku. Aku jadi lebih berani ngomong dan sekarang lebih cepat paham soal reading.',
    nama_siswa: 'Bima Santoso',
    jenjang_siswa: 'SMA / SMK',
    nama_tutor: 'Kak Sinta Dewi',
    dibuat_pada: '2026-12-17 16:40:00',
  },
  {
    rating: 5,
    komentar:
      'Aku dibantu banget buat ngerti statistik buat skripsi. Kak Dimas sabar ngulang materi dari dasar sampai aku benar-benar paham.',
    nama_siswa: 'Alya Putri',
    jenjang_siswa: 'Mahasiswa',
    nama_tutor: 'Kak Dimas Wijaya',
    dibuat_pada: '2026-12-16 19:05:00',
  },
  {
    rating: 5,
    komentar:
      'Belajar sama Kak Alya rasanya kayak main sambil belajar. Sekarang Rafi udah lancar perkalian dan nggak takut lagi sama pelajaran Matematika.',
    nama_siswa: 'Rafi Akbar',
    jenjang_siswa: 'SD',
    nama_tutor: 'Kak Alya Rahmawati',
    dibuat_pada: '2026-12-15 13:20:00',
  },
  {
    rating: 5,
    komentar:
      'Materi Excel kantor dijelasin pakai contoh nyata pekerjaan aku. Nggak lama setelah kelas, aku langsung bisa bikin laporan otomatis di kantor.',
    nama_siswa: 'Kevin Wijaya',
    jenjang_siswa: 'Umum & Pegawai',
    nama_tutor: 'Kak Fajar Nugroho',
    dibuat_pada: '2026-12-14 10:30:00',
  },
  {
    rating: 4,
    komentar:
      'Penjelasan IPA-nya enak diikuti dan banyak contoh soal. Kadang sesi terasa kurang waktu buat latihan, tapi overall membantu banget buat ulangan.',
    nama_siswa: 'Zahra Aulia',
    jenjang_siswa: 'SMP',
    nama_tutor: 'Kak Nabila Putri',
    dibuat_pada: '2026-12-13 15:10:00',
  },
  {
    rating: 5,
    komentar:
      'Persiapan TOEFL-nya terarah banget. Kak Tania kasih strategi per bagian dan aku jadi lebih siap waktu tes.',
    nama_siswa: 'Siti Rahma',
    jenjang_siswa: 'Mahasiswa',
    nama_tutor: 'Kak Tania Saputri',
    dibuat_pada: '2026-12-12 18:45:00',
  },
  {
    rating: 5,
    komentar:
      'Fisikanya jadi masuk akal karena Kak Reza selalu mulai dari konsep dasar lalu latihan soal bertingkat. Sekarang aku malah suka Fisika.',
    nama_siswa: 'Dimas Arya',
    jenjang_siswa: 'SMA / SMK',
    nama_tutor: 'Kak Reza Mahendra',
    dibuat_pada: '2026-12-11 14:00:00',
  },
  {
    rating: 4,
    komentar:
      'Kelas conversation-nya nyaman untuk pemula kayak aku. Tutor ramah, cuma jadwalnya perlu diatur lebih awal karena slotnya cepat penuh.',
    nama_siswa: 'Farah Diba',
    jenjang_siswa: 'Umum & Pegawai',
    nama_tutor: 'Kak Sinta Dewi',
    dibuat_pada: '2026-12-10 20:15:00',
  },
];

let schemaReadyPromise = null;

async function ensureShowcaseSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tutor_publik (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      nip VARCHAR(30) NOT NULL,
      nama_lengkap VARCHAR(120) NOT NULL,
      status_kepegawaian ENUM('tetap', 'kontrak', 'tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
      cabang_nama VARCHAR(120) NULL,
      total_mengajar INT UNSIGNED NOT NULL DEFAULT 0,
      foto_url VARCHAR(500) NULL,
      urutan INT NOT NULL DEFAULT 0,
      status_aktif TINYINT(1) NOT NULL DEFAULT 1,
      dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_tutor_publik_nip (nip)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [fotoCol] = await pool.query(`SHOW COLUMNS FROM tutor_publik LIKE 'foto_url'`);
  if (fotoCol.length === 0) {
    await pool.query(`ALTER TABLE tutor_publik ADD COLUMN foto_url VARCHAR(500) NULL AFTER total_mengajar`);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tutor_foto (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      nip VARCHAR(30) NOT NULL,
      foto_url VARCHAR(500) NOT NULL,
      nama_file VARCHAR(255) NULL,
      diperbarui_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_tutor_foto_nip (nip)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ulasan_siswa (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
      komentar TEXT NOT NULL,
      nama_siswa VARCHAR(120) NOT NULL,
      jenjang_siswa VARCHAR(60) NOT NULL DEFAULT '',
      nama_tutor VARCHAR(120) NOT NULL DEFAULT '',
      dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      status_tampil TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (id),
      KEY idx_ulasan_siswa_tampil (status_tampil, dibuat_pada)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [[tutorCount]] = await pool.query('SELECT COUNT(*) AS total FROM tutor_publik');
  if (Number(tutorCount?.total || 0) === 0) {
    await pool.query(
      `INSERT INTO tutor_publik
        (nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar, urutan)
       VALUES ?`,
      [
        TUTOR_SEED.map((t) => [
          t.nip,
          t.nama_lengkap,
          t.status_kepegawaian,
          t.cabang_nama,
          t.total_mengajar,
          t.urutan,
        ]),
      ]
    );
  }

  const [[reviewCount]] = await pool.query('SELECT COUNT(*) AS total FROM ulasan_siswa');
  if (Number(reviewCount?.total || 0) === 0) {
    await pool.query(
      `INSERT INTO ulasan_siswa
        (rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, dibuat_pada)
       VALUES ?`,
      [
        REVIEW_SEED.map((r) => [
          r.rating,
          r.komentar,
          r.nama_siswa,
          r.jenjang_siswa,
          r.nama_tutor,
          r.dibuat_pada,
        ]),
      ]
    );
  }
}

export function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = ensureShowcaseSchema().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export async function getLocalPublicTutors() {
  await ensureSchema();
  const [tutors] = await pool.query(
    `SELECT tp.id, tp.nip, tp.nama_lengkap, tp.status_kepegawaian, tp.cabang_nama, tp.total_mengajar,
            COALESCE(tf.foto_url, tp.foto_url) AS foto_url
     FROM tutor_publik tp
     LEFT JOIN tutor_foto tf ON tf.nip = tp.nip
     WHERE tp.status_aktif = 1
     ORDER BY tp.urutan ASC, tp.id ASC
     LIMIT 50`
  );
  return tutors;
}

export async function attachTutorPhotos(tutors) {
  if (!Array.isArray(tutors) || tutors.length === 0) return tutors;
  await ensureSchema();
  const [rows] = await pool.query(`SELECT nip, foto_url FROM tutor_foto`);
  const [pubRows] = await pool.query(`SELECT nip, foto_url FROM tutor_publik WHERE foto_url IS NOT NULL`);
  const map = new Map();
  for (const r of pubRows) {
    if (r.foto_url) map.set(r.nip, r.foto_url);
  }
  for (const r of rows) {
    if (r.foto_url) map.set(r.nip, r.foto_url);
  }
  return tutors.map((t) => ({
    ...t,
    foto_url: t.foto_url || map.get(t.nip) || null,
  }));
}

export async function upsertTutorPhoto(req, res) {
  try {
    await ensureSchema();
    const nip = String(req.params.nip || '').trim();
    if (!nip) {
      return res.status(400).json({ success: false, message: 'NIP tutor wajib diisi.' });
    }
    const bodyUrl = req.body?.foto_url ? String(req.body.foto_url).trim() : '';
    const finalUrl = req.file ? `/static/uploads/${req.file.filename}` : bodyUrl;
    if (!finalUrl) {
      return res.status(400).json({ success: false, message: 'File foto atau foto_url wajib diisi.' });
    }
    const fileName = req.file ? req.file.originalname : null;
    await pool.query(
      `INSERT INTO tutor_foto (nip, foto_url, nama_file)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE foto_url = VALUES(foto_url), nama_file = VALUES(nama_file)`,
      [nip, finalUrl, fileName]
    );
    await pool.query(`UPDATE tutor_publik SET foto_url = ? WHERE nip = ?`, [finalUrl, nip]);
    return res.json({ success: true, nip, foto_url: finalUrl });
  } catch (err) {
    console.error('[ADMIN] upsertTutorPhoto:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan foto tutor.' });
  }
}

export async function deleteTutorPhoto(req, res) {
  try {
    await ensureSchema();
    const nip = String(req.params.nip || '').trim();
    await pool.query(`DELETE FROM tutor_foto WHERE nip = ?`, [nip]);
    await pool.query(`UPDATE tutor_publik SET foto_url = NULL WHERE nip = ?`, [nip]);
    return res.json({ success: true, message: 'Foto tutor dihapus.' });
  } catch (err) {
    console.error('[ADMIN] deleteTutorPhoto:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus foto tutor.' });
  }
}

export async function getLocalPublicReviews() {
  await ensureSchema();
  const [reviews] = await pool.query(
    `SELECT id, rating, komentar, dibuat_pada, nama_siswa, jenjang_siswa, nama_tutor
     FROM ulasan_siswa
     WHERE status_tampil = 1
     ORDER BY dibuat_pada DESC, id DESC
     LIMIT 12`
  );
  const [[stats]] = await pool.query(
    `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS average_rating
     FROM ulasan_siswa
     WHERE status_tampil = 1`
  );
  return {
    reviews,
    total: Number(stats?.total || 0),
    average_rating: Number(stats?.average_rating || 0),
  };
}

export async function getPublicTutorsWithFallback(_req, res) {
  try {
    const local = await getLocalPublicTutors();
    return res.json({ success: true, tutors: local });
  } catch (err) {
    console.error('[PUBLIC] getPublicTutorsWithFallback:', err?.code ? `${err.code}: ${err.sqlMessage || err.message}` : err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar tutor.' });
  }
}

export async function getPublicReviewsWithFallback(_req, res) {
  try {
    const local = await getLocalPublicReviews();
    return res.json(local);
  } catch (err) {
    console.error('[PUBLIC] getPublicReviewsWithFallback:', err?.code ? `${err.code}: ${err.sqlMessage || err.message}` : err);
    return res.status(500).json({ reviews: [], total: 0, average_rating: 0 });
  }
}

const VALID_KEPEGAWAIAN = new Set(['tetap', 'kontrak', 'tidak_tetap']);

export async function adminListTutors(_req, res) {
  try {
    await ensureSchema();
    const [rows] = await pool.query(
      `SELECT tp.id, tp.nip, tp.nama_lengkap, tp.status_kepegawaian, tp.cabang_nama,
              tp.total_mengajar, COALESCE(tf.foto_url, tp.foto_url, '') AS foto_url,
              tp.urutan, tp.status_aktif
       FROM tutor_publik tp
       LEFT JOIN tutor_foto tf ON tf.nip = tp.nip
       ORDER BY tp.urutan ASC, tp.id ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('[ADMIN] adminListTutors:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar tutor.' });
  }
}

export async function adminCreateTutor(req, res) {
  try {
    await ensureSchema();
    const nama_lengkap = String(req.body?.nama_lengkap || '').trim();
    if (!nama_lengkap) {
      return res.status(400).json({ success: false, message: 'Nama tutor wajib diisi.' });
    }
    const nip = String(req.body?.nip || '').trim() || `TUT-${Date.now().toString().slice(-6)}`;
    const rawStatus = String(req.body?.status_kepegawaian || 'tetap').trim();
    const status_kepegawaian = VALID_KEPEGAWAIAN.has(rawStatus) ? rawStatus : 'tetap';
    const cabang_nama = req.body?.cabang_nama ? String(req.body.cabang_nama).trim() : null;
    const total_mengajar = Math.max(0, Number(req.body?.total_mengajar) || 0);
    const foto_url = req.body?.foto_url ? String(req.body.foto_url).trim() : null;
    const urutan = Number(req.body?.urutan) || 0;
    const status_aktif = req.body?.status_aktif === false || req.body?.status_aktif === 0 ? 0 : 1;

    const [result] = await pool.query(
      `INSERT INTO tutor_publik
        (nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar, foto_url, urutan, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar, foto_url, urutan, status_aktif]
    );

    if (foto_url) {
      await pool.query(
        `INSERT INTO tutor_foto (nip, foto_url) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE foto_url = VALUES(foto_url)`,
        [nip, foto_url]
      );
    }

    const [[created]] = await pool.query(
      `SELECT id, nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar,
              COALESCE(foto_url, '') AS foto_url, urutan, status_aktif
       FROM tutor_publik WHERE id = ?`,
      [result.insertId]
    );
    return res.status(201).json({ success: true, message: 'Tutor berhasil ditambahkan.', data: created });
  } catch (err) {
    console.error('[ADMIN] adminCreateTutor:', err);
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'NIP tutor sudah digunakan.' });
    }
    return res.status(500).json({ success: false, message: 'Gagal menambahkan tutor.' });
  }
}

export async function adminUpdateTutor(req, res) {
  try {
    await ensureSchema();
    const id = Number(req.params.id);
    const [[existing]] = await pool.query(`SELECT * FROM tutor_publik WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tutor tidak ditemukan.' });
    }

    const nama_lengkap = String(req.body?.nama_lengkap ?? existing.nama_lengkap).trim();
    if (!nama_lengkap) {
      return res.status(400).json({ success: false, message: 'Nama tutor wajib diisi.' });
    }
    const nip = String(req.body?.nip ?? existing.nip).trim() || existing.nip;
    const rawStatus = String(req.body?.status_kepegawaian ?? existing.status_kepegawaian).trim();
    const status_kepegawaian = VALID_KEPEGAWAIAN.has(rawStatus) ? rawStatus : existing.status_kepegawaian;
    const cabang_nama =
      req.body?.cabang_nama !== undefined
        ? String(req.body.cabang_nama || '').trim() || null
        : existing.cabang_nama;
    const total_mengajar =
      req.body?.total_mengajar !== undefined
        ? Math.max(0, Number(req.body.total_mengajar) || 0)
        : existing.total_mengajar;
    const foto_url =
      req.body?.foto_url !== undefined
        ? String(req.body.foto_url || '').trim() || null
        : existing.foto_url;
    const urutan = req.body?.urutan !== undefined ? Number(req.body.urutan) || 0 : existing.urutan;
    const status_aktif =
      req.body?.status_aktif !== undefined
        ? req.body.status_aktif === false || req.body.status_aktif === 0
          ? 0
          : 1
        : existing.status_aktif;

    await pool.query(
      `UPDATE tutor_publik
       SET nip = ?, nama_lengkap = ?, status_kepegawaian = ?, cabang_nama = ?,
           total_mengajar = ?, foto_url = ?, urutan = ?, status_aktif = ?
       WHERE id = ?`,
      [nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar, foto_url, urutan, status_aktif, id]
    );

    if (existing.nip !== nip) {
      await pool.query(`DELETE FROM tutor_foto WHERE nip = ?`, [existing.nip]);
    }
    if (foto_url) {
      await pool.query(
        `INSERT INTO tutor_foto (nip, foto_url) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE foto_url = VALUES(foto_url)`,
        [nip, foto_url]
      );
    } else {
      await pool.query(`DELETE FROM tutor_foto WHERE nip = ?`, [nip]);
    }

    const [[updated]] = await pool.query(
      `SELECT id, nip, nama_lengkap, status_kepegawaian, cabang_nama, total_mengajar,
              COALESCE(foto_url, '') AS foto_url, urutan, status_aktif
       FROM tutor_publik WHERE id = ?`,
      [id]
    );
    return res.json({ success: true, message: 'Data tutor diperbarui.', data: updated });
  } catch (err) {
    console.error('[ADMIN] adminUpdateTutor:', err);
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'NIP tutor sudah digunakan.' });
    }
    return res.status(500).json({ success: false, message: 'Gagal memperbarui tutor.' });
  }
}

export async function adminDeleteTutor(req, res) {
  try {
    await ensureSchema();
    const id = Number(req.params.id);
    const [[existing]] = await pool.query(`SELECT nip FROM tutor_publik WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tutor tidak ditemukan.' });
    }
    await pool.query(`DELETE FROM tutor_publik WHERE id = ?`, [id]);
    await pool.query(`DELETE FROM tutor_foto WHERE nip = ?`, [existing.nip]);
    return res.json({ success: true, message: 'Tutor berhasil dihapus.' });
  } catch (err) {
    console.error('[ADMIN] adminDeleteTutor:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus tutor.' });
  }
}

export async function adminListReviews(_req, res) {
  try {
    await ensureSchema();
    const [rows] = await pool.query(
      `SELECT id, rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, dibuat_pada, status_tampil
       FROM ulasan_siswa
       ORDER BY dibuat_pada DESC, id DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('[ADMIN] adminListReviews:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar ulasan.' });
  }
}

export async function adminCreateReview(req, res) {
  try {
    await ensureSchema();
    const nama_siswa = String(req.body?.nama_siswa || '').trim();
    const komentar = String(req.body?.komentar || '').trim();
    if (!nama_siswa || !komentar) {
      return res.status(400).json({ success: false, message: 'Nama siswa dan komentar wajib diisi.' });
    }
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating) || 5));
    const jenjang_siswa = String(req.body?.jenjang_siswa || '').trim();
    const nama_tutor = String(req.body?.nama_tutor || '').trim();
    const status_tampil = req.body?.status_tampil === false || req.body?.status_tampil === 0 ? 0 : 1;

    const [result] = await pool.query(
      `INSERT INTO ulasan_siswa (rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, status_tampil)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, status_tampil]
    );

    const [[created]] = await pool.query(
      `SELECT id, rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, dibuat_pada, status_tampil
       FROM ulasan_siswa WHERE id = ?`,
      [result.insertId]
    );
    return res.status(201).json({ success: true, message: 'Ulasan berhasil ditambahkan.', data: created });
  } catch (err) {
    console.error('[ADMIN] adminCreateReview:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan ulasan.' });
  }
}

export async function adminUpdateReview(req, res) {
  try {
    await ensureSchema();
    const id = Number(req.params.id);
    const [[existing]] = await pool.query(`SELECT * FROM ulasan_siswa WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan.' });
    }

    const nama_siswa = String(req.body?.nama_siswa ?? existing.nama_siswa).trim();
    const komentar = String(req.body?.komentar ?? existing.komentar).trim();
    if (!nama_siswa || !komentar) {
      return res.status(400).json({ success: false, message: 'Nama siswa dan komentar wajib diisi.' });
    }
    const rating =
      req.body?.rating !== undefined
        ? Math.min(5, Math.max(1, Number(req.body.rating) || 5))
        : existing.rating;
    const jenjang_siswa =
      req.body?.jenjang_siswa !== undefined
        ? String(req.body.jenjang_siswa || '').trim()
        : existing.jenjang_siswa;
    const nama_tutor =
      req.body?.nama_tutor !== undefined
        ? String(req.body.nama_tutor || '').trim()
        : existing.nama_tutor;
    const status_tampil =
      req.body?.status_tampil !== undefined
        ? req.body.status_tampil === false || req.body.status_tampil === 0
          ? 0
          : 1
        : existing.status_tampil;

    await pool.query(
      `UPDATE ulasan_siswa
       SET rating = ?, komentar = ?, nama_siswa = ?, jenjang_siswa = ?, nama_tutor = ?, status_tampil = ?
       WHERE id = ?`,
      [rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, status_tampil, id]
    );

    const [[updated]] = await pool.query(
      `SELECT id, rating, komentar, nama_siswa, jenjang_siswa, nama_tutor, dibuat_pada, status_tampil
       FROM ulasan_siswa WHERE id = ?`,
      [id]
    );
    return res.json({ success: true, message: 'Ulasan diperbarui.', data: updated });
  } catch (err) {
    console.error('[ADMIN] adminUpdateReview:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui ulasan.' });
  }
}

export async function adminDeleteReview(req, res) {
  try {
    await ensureSchema();
    const id = Number(req.params.id);
    const [result] = await pool.query(`DELETE FROM ulasan_siswa WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Ulasan berhasil dihapus.' });
  } catch (err) {
    console.error('[ADMIN] adminDeleteReview:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus ulasan.' });
  }
}
