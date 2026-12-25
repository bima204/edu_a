import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

const getSecret = () => process.env.JWT_SECRET || 'edua_jwt_secret_change_me_in_production_2026';

async function ensureTutorRoleId(conn) {
  const [[existing]] = await conn.query("SELECT id FROM peran WHERE kode = 'tutor' LIMIT 1");
  if (existing?.id) return existing.id;
  const [ins] = await conn.query(
    `INSERT INTO peran (kode, nama, deskripsi, peran_sistem)
     VALUES ('tutor', 'Tutor', 'Pengajar / Tutor EduA', 1)`
  );
  return ins.insertId;
}

export async function ensureIzinTutorTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS izin_tutor (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      cabang_id INT UNSIGNED NULL,
      tutor_id INT UNSIGNED NOT NULL,
      sesi_id BIGINT UNSIGNED NULL,
      tanggal_izin DATE NOT NULL,
      jenis ENUM('Sakit','Izin','Keperluan Lain') NOT NULL DEFAULT 'Izin',
      alasan VARCHAR(255) NOT NULL,
      status ENUM('menunggu','disetujui','ditolak') NOT NULL DEFAULT 'menunggu',
      tutor_pengganti_id INT UNSIGNED NULL,
      catatan_admin VARCHAR(255) NULL,
      diproses_oleh INT UNSIGNED NULL,
      dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

/**
 * Daftar tutor aktif untuk halaman publik Landing Page
 * GET /api/public/tutors
 */
export async function getPublicTutors(_req, res) {
  try {
    const [tutors] = await pool.query(
      `SELECT t.id, t.nip, t.nama_lengkap, t.status_kepegawaian, c.nama AS cabang_nama,
              (SELECT COUNT(*) FROM sesi_kelas sk WHERE sk.tutor_aktual_id = t.id AND sk.status = 'selesai') AS total_mengajar
       FROM tutor t
       LEFT JOIN cabang c ON c.id = t.cabang_id
       WHERE t.status_aktif = 1
         AND (c.status_aktif = 1 OR c.id IS NULL)
       ORDER BY t.id ASC
       LIMIT 50`
    );
    return res.json({ success: true, tutors });
  } catch (err) {
    console.error('[TUTOR_PORTAL] getPublicTutors:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar tutor.' });
  }
}

/**
 * Registrasi / Aktivasi Akun Tutor (sinkron langsung ke tabel pengguna + tutor di Management)
 * POST /api/public/tutor-register
 */
export async function registerTutorPortal(req, res) {
  const { nama_lengkap, email, telepon, nip, password, cabang_id } = req.body || {};
  if (!nama_lengkap || !email || !password || String(password).length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Nama lengkap, email, dan kata sandi (min. 6 karakter) wajib diisi.',
    });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const cleanName = String(nama_lengkap).trim();
  const cleanPhone = telepon ? String(telepon).trim() : null;
  const cleanNip = nip ? String(nip).trim() : null;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[existingUser]] = await conn.query(
      'SELECT id FROM pengguna WHERE email = ? LIMIT 1',
      [cleanEmail]
    );
    if (existingUser) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan masuk melalui tab Masuk.',
      });
    }

    let cabangId = cabang_id ? Number(cabang_id) : null;
    if (!cabangId) {
      const [[c]] = await conn.query('SELECT id FROM cabang WHERE status_aktif = 1 ORDER BY id ASC LIMIT 1');
      cabangId = c?.id ?? 1;
    }

    const tutorRoleId = await ensureTutorRoleId(conn);
    const hash = await bcrypt.hash(String(password), 10);

    // Cek apakah data tutor sudah dibuat Admin sebelumnya berdasarkan email atau NIP
    let tutorRow = null;
    const [matchedTutors] = await conn.query(
      `SELECT * FROM tutor
       WHERE (email IS NOT NULL AND LOWER(email) = ?)
          OR (? IS NOT NULL AND nip = ?)
       LIMIT 1`,
      [cleanEmail, cleanNip, cleanNip]
    );
    tutorRow = matchedTutors[0] || null;

    const finalNip = tutorRow?.nip || cleanNip || `TTR-${Date.now().toString().slice(-5)}`;

    const [insUser] = await conn.query(
      `INSERT INTO pengguna
         (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        tutorRow?.cabang_id || cabangId,
        tutorRoleId,
        finalNip,
        cleanName,
        cleanEmail,
        cleanPhone,
        hash,
        tutorRow?.status_kepegawaian || 'tidak_tetap',
      ]
    );

    let tutorId = tutorRow?.id;
    if (tutorRow) {
      await conn.query(
        `UPDATE tutor
         SET pengguna_id = ?, nama_lengkap = COALESCE(NULLIF(?, ''), nama_lengkap),
             telepon = COALESCE(?, telepon), email = COALESCE(?, email), status_aktif = 1
         WHERE id = ?`,
        [insUser.insertId, cleanName, cleanPhone, cleanEmail, tutorRow.id]
      );
    } else {
      const [insTutor] = await conn.query(
        `INSERT INTO tutor
           (cabang_id, pengguna_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, 'tidak_tetap', 0.00, 1)`,
        [cabangId, insUser.insertId, finalNip, cleanName, cleanPhone, cleanEmail]
      );
      tutorId = insTutor.insertId;
    }

    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'DAFTAR_AKUN_TUTOR',
      tipeEntitas: 'tutor',
      idEntitas: tutorId,
      keterangan: `Akun tutor aktif: ${cleanName} (${finalNip})`,
    });

    const token = jwt.sign(
      {
        sub: insUser.insertId,
        tutorId,
        role: 'tutor',
        cabangId: tutorRow?.cabang_id || cabangId,
        nama: cleanName,
      },
      getSecret(),
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: tutorId,
        nip: finalNip,
        nama_lengkap: cleanName,
        email: cleanEmail,
        peran: 'tutor',
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error('[TUTOR_PORTAL] registerTutorPortal:', err);
    return res.status(500).json({ success: false, message: 'Gagal membuat akun tutor.' });
  } finally {
    conn.release();
  }
}

/**
 * Login Portal Tutor (Email / NIP + Kata Sandi)
 * POST /api/public/tutor-login
 */
export async function loginTutorPortal(req, res) {
  const identifier = String(req.body?.identifier || req.body?.email || '').trim();
  const password = String(req.body?.password || '').trim();

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email/NIP dan kata sandi wajib diisi.',
    });
  }

  try {
    const [[row]] = await pool.query(
      `SELECT t.id AS tutor_id, t.cabang_id, t.nip, t.nama_lengkap, t.email, t.status_aktif AS tutor_aktif,
              p.id AS pengguna_id, p.kata_sandi, p.status_aktif AS user_aktif
       FROM tutor t
       JOIN pengguna p ON p.id = t.pengguna_id
       WHERE (LOWER(t.email) = LOWER(?) OR LOWER(p.email) = LOWER(?) OR t.nip = ?)
       LIMIT 1`,
      [identifier, identifier, identifier]
    );

    if (!row || !row.tutor_aktif || !row.user_aktif) {
      return res.status(401).json({
        success: false,
        message: 'Akun tutor tidak ditemukan atau belum diaktifkan.',
      });
    }

    const valid = await bcrypt.compare(password, row.kata_sandi);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Email/NIP atau kata sandi salah.',
      });
    }

    await pool.query('UPDATE pengguna SET login_terakhir = NOW() WHERE id = ?', [row.pengguna_id]);

    const token = jwt.sign(
      {
        sub: row.pengguna_id,
        tutorId: row.tutor_id,
        role: 'tutor',
        cabangId: row.cabang_id,
        nama: row.nama_lengkap,
      },
      getSecret(),
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: row.tutor_id,
        nip: row.nip,
        nama_lengkap: row.nama_lengkap,
        email: row.email,
        peran: 'tutor',
      },
    });
  } catch (err) {
    console.error('[TUTOR_PORTAL] loginTutorPortal:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses login tutor.' });
  }
}

/**
 * Data Portal Tutor (Jadwal sinkron dengan Schedule Board, Pengajuan Pengganti & Estimasi Honor)
 * GET /api/portal/tutor
 */
export async function getTutorPortalData(req, res) {
  const tutorId = Number(req.user?.tutorId || 0);
  if (req.user?.role !== 'tutor' || !tutorId) {
    return res.status(403).json({ success: false, message: 'Akses khusus akun tutor.' });
  }

  try {
    const [[tutor]] = await pool.query(
      `SELECT t.id, t.nip, t.nama_lengkap, t.email, t.telepon, t.status_kepegawaian,
              t.tarif_per_sesi, t.status_aktif, c.nama AS cabang_nama
       FROM tutor t
       LEFT JOIN cabang c ON c.id = t.cabang_id
       WHERE t.id = ? LIMIT 1`,
      [tutorId]
    );
    if (!tutor) {
      return res.status(404).json({ success: false, message: 'Data tutor tidak ditemukan.' });
    }

    const [schedules] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.waktu_selesai, sk.nama_lokasi, sk.nominal_honor,
              sk.status, sk.catatan,
              m.nama AS nama_mapel,
              s.nama_lengkap AS nama_siswa,
              s.jenjang_kelas,
              c.nama AS cabang_nama
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       LEFT JOIN cabang c ON c.id = sk.cabang_id
       WHERE sk.tutor_aktual_id = ? OR sk.tutor_utama_id = ?
       ORDER BY sk.waktu_mulai DESC
       LIMIT 100`,
      [tutorId, tutorId]
    );

    const [substitutes] = await pool.query(
      `SELECT pp.id, pp.sesi_id, pp.alasan, pp.status, pp.dibuat_pada,
              sk.waktu_mulai, m.nama AS nama_mapel,
              tp.nama_lengkap AS nama_pengganti
       FROM pengajuan_pengganti pp
       JOIN sesi_kelas sk ON sk.id = pp.sesi_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN tutor tp ON tp.id = pp.tutor_pengganti_id
       WHERE pp.tutor_asal_id = ? OR pp.tutor_pengganti_id = ?
       ORDER BY pp.id DESC
       LIMIT 30`,
      [tutorId, tutorId]
    );

    await ensureIzinTutorTable();
    const [leaveRequests] = await pool.query(
      `SELECT it.id, it.sesi_id, it.tanggal_izin, it.jenis, it.alasan, it.status,
              it.catatan_admin, it.dibuat_pada, it.diperbarui_pada,
              m.nama AS nama_mapel, sk.waktu_mulai,
              tp.nama_lengkap AS nama_pengganti
       FROM izin_tutor it
       LEFT JOIN sesi_kelas sk ON sk.id = it.sesi_id
       LEFT JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN tutor tp ON tp.id = it.tutor_pengganti_id
       WHERE it.tutor_id = ?
       ORDER BY it.id DESC
       LIMIT 30`,
      [tutorId]
    );

    const selesaiList = schedules.filter((s) => s.status === 'selesai');
    const terjadwalCount = schedules.filter((s) => s.status === 'terjadwal' || s.status === 'berlangsung').length;
    const estimasiHonor = selesaiList.reduce(
      (acc, s) => acc + (Number(s.nominal_honor || 0) || Number(tutor.tarif_per_sesi || 0)),
      0
    );

    return res.json({
      success: true,
      tutor,
      summary: {
        totalSesi: schedules.length,
        selesaiCount: selesaiList.length,
        terjadwalCount,
        estimasiHonor,
      },
      schedules,
      substitutes,
      leaveRequests,
    });
  } catch (err) {
    console.error('[TUTOR_PORTAL] getTutorPortalData:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat jadwal & data tutor.' });
  }
}

/**
 * Tutor mengisi Jurnal Mengajar & Status Sesi langsung dari Portal Tutor
 * POST /api/portal/tutor/sessions/:id/journal
 */
export async function submitTutorJournal(req, res) {
  const tutorId = Number(req.user?.tutorId || 0);
  const sesiId = Number(req.params.id);
  const { status, catatan } = req.body || {};
  if (req.user?.role !== 'tutor' || !tutorId) {
    return res.status(403).json({ success: false, message: 'Akses khusus akun tutor.' });
  }

  const allowedStatus = ['terjadwal', 'berlangsung', 'selesai', 'tidak_hadir', 'izin'];
  const finalStatus = allowedStatus.includes(status) ? status : 'selesai';

  try {
    const [result] = await pool.query(
      `UPDATE sesi_kelas
       SET status = ?, catatan = ?
       WHERE id = ? AND (tutor_aktual_id = ? OR tutor_utama_id = ?)`,
      [finalStatus, catatan ? String(catatan).trim() : null, sesiId, tutorId, tutorId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Sesi jadwal tidak ditemukan untuk tutor ini.' });
    }

    return res.json({ success: true, message: 'Jurnal mengajar & status sesi berhasil disimpan!' });
  } catch (err) {
    console.error('[TUTOR_PORTAL] submitTutorJournal:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan jurnal mengajar.' });
  }
}

/**
 * Tutor mengajukan Tutor Pengganti untuk sesi miliknya
 * POST /api/portal/tutor/substitutes
 */
/**
 * Tutor mengajukan Sakit / Izin (tanpa auto-substitusi; Admin yang mencari pengganti & menyetujui)
 * POST /api/portal/tutor/substitutes
 */
export async function requestTutorSubstitute(req, res) {
  const tutorId = Number(req.user?.tutorId || 0);
  const { sesi_id, tanggal_izin, jenis, alasan } = req.body || {};
  if (req.user?.role !== 'tutor' || !tutorId) {
    return res.status(403).json({ success: false, message: 'Akses khusus akun tutor.' });
  }
  if (!alasan || !String(alasan).trim()) {
    return res.status(400).json({ success: false, message: 'Alasan sakit/izin wajib diisi.' });
  }

  const allowedJenis = ['Sakit', 'Izin', 'Keperluan Lain'];
  const finalJenis = allowedJenis.includes(jenis) ? jenis : 'Izin';
  const cleanReason = String(alasan).trim().slice(0, 240);
  const targetSesiId = sesi_id ? Number(sesi_id) : null;
  const targetTanggal = tanggal_izin && /^\d{4}-\d{2}-\d{2}$/.test(String(tanggal_izin))
    ? String(tanggal_izin)
    : new Date().toISOString().slice(0, 10);

  try {
    await ensureIzinTutorTable();

    if (targetSesiId) {
      const [[sesi]] = await pool.query(
        'SELECT id FROM sesi_kelas WHERE id = ? AND (tutor_aktual_id = ? OR tutor_utama_id = ?) LIMIT 1',
        [targetSesiId, tutorId, tutorId]
      );
      if (!sesi) {
        return res.status(404).json({ success: false, message: 'Sesi jadwal tidak ditemukan.' });
      }
    }

    const [ins] = await pool.query(
      `INSERT INTO izin_tutor (cabang_id, tutor_id, sesi_id, tanggal_izin, jenis, alasan, status)
       VALUES (?, ?, ?, ?, ?, ?, 'menunggu')`,
      [req.user?.cabangId || null, tutorId, targetSesiId, targetTanggal, finalJenis, cleanReason]
    );

    await recordAuditLog({
      req,
      modul: 'izin_tutor',
      aksi: 'AJUKAN_IZIN',
      tipeEntitas: 'izin_tutor',
      idEntitas: ins.insertId,
      keterangan: `Tutor mengajukan ${finalJenis} (${targetTanggal}): ${cleanReason}`,
    });

    return res.status(201).json({
      success: true,
      id: ins.insertId,
      message: 'Pengajuan izin berhasil dikirim ke Admin. Admin akan meninjau & mencarikan tutor pengganti.',
    });
  } catch (err) {
    console.error('[TUTOR_PORTAL] requestTutorSubstitute:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengirim pengajuan izin.' });
  }
}

export async function listAdminTutorLeaves(req, res) {
  try {
    await ensureIzinTutorTable();
    const bAnd = req.activeBranchId ? ` AND it.cabang_id = ${Number(req.activeBranchId)}` : '';
    const [leaves] = await pool.query(
      `SELECT it.*, t.nama_lengkap AS nama_tutor, t.nip,
              m.nama AS nama_mapel, sk.waktu_mulai,
              tp.nama_lengkap AS nama_pengganti
       FROM izin_tutor it
       JOIN tutor t ON t.id = it.tutor_id
       LEFT JOIN sesi_kelas sk ON sk.id = it.sesi_id
       LEFT JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN tutor tp ON tp.id = it.tutor_pengganti_id
       WHERE 1=1${bAnd}
       ORDER BY FIELD(it.status, 'menunggu', 'disetujui', 'ditolak'), it.id DESC
       LIMIT 100`
    );
    return res.json({ success: true, leaves });
  } catch (err) {
    console.error('[TUTOR_PORTAL] listAdminTutorLeaves:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar izin tutor.' });
  }
}

export async function decideAdminTutorLeave(req, res) {
  const leaveId = Number(req.params.id);
  const { status, tutor_pengganti_id, catatan_admin } = req.body || {};
  if (!['disetujui', 'ditolak'].includes(status)) {
    return res.status(400).json({ message: 'Status keputusan harus disetujui atau ditolak.' });
  }

  const conn = await pool.getConnection();
  try {
    await ensureIzinTutorTable();
    await conn.beginTransaction();
    const [[leave]] = await conn.query('SELECT * FROM izin_tutor WHERE id = ? LIMIT 1', [leaveId]);
    if (!leave) {
      await conn.rollback();
      return res.status(404).json({ message: 'Data izin tutor tidak ditemukan.' });
    }

    const penggantiId = tutor_pengganti_id ? Number(tutor_pengganti_id) : null;
    await conn.query(
      `UPDATE izin_tutor
       SET status = ?, tutor_pengganti_id = ?, catatan_admin = ?, diproses_oleh = ?
       WHERE id = ?`,
      [status, penggantiId, catatan_admin ? String(catatan_admin).trim() : null, req.user?.sub || null, leaveId]
    );

    if (status === 'disetujui' && leave.sesi_id && penggantiId) {
      await conn.query('UPDATE sesi_kelas SET tutor_aktual_id = ? WHERE id = ?', [penggantiId, leave.sesi_id]);
      const [[dupSub]] = await conn.query(
        "SELECT id FROM pengajuan_pengganti WHERE sesi_id = ? AND status IN ('menunggu', 'selesai') LIMIT 1",
        [leave.sesi_id]
      );
      if (!dupSub) {
        await conn.query(
          `INSERT INTO pengajuan_pengganti
             (sesi_id, tutor_asal_id, tutor_pengganti_id, mode_bagi_honor, persen_pengganti, alasan, status, disetujui_oleh, selesai_pada)
           VALUES (?, ?, ?, 'alih_penuh', 100, ?, 'selesai', ?, NOW())`,
          [leave.sesi_id, leave.tutor_id, penggantiId, leave.alasan || 'Izin tutor disetujui admin', req.user?.sub || null]
        );
      }
    }

    await conn.commit();
    return res.json({
      success: true,
      message:
        status === 'disetujui'
          ? 'Izin tutor disetujui! Pemberitahuan otomatis tampil di halaman Tutor.'
          : 'Pengajuan izin tutor ditolak.',
    });
  } catch (err) {
    await conn.rollback();
    console.error('[TUTOR_PORTAL] decideAdminTutorLeave:', err);
    return res.status(500).json({ message: 'Gagal memproses keputusan izin tutor.' });
  } finally {
    conn.release();
  }
}
