import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';
import { ensureIzinTutorTable } from './tutorPortalController.js';
import { ensureHolidayEventSchema } from './extraModulesController.js';
import jwt from 'jsonwebtoken';

// --- PENGATURAN APLIKASI (Branding & White-Label Words) ---
export async function getSettings(_req, res) {
  try {
    const [rows] = await pool.query('SELECT kunci, nilai FROM pengaturan_aplikasi ORDER BY kunci');
    const settings = {};
    for (const r of rows) settings[r.kunci] = r.nilai;
    return res.json({ settings });
  } catch (err) {
    console.error('[SETTINGS] getSettings:', err);
    return res.status(500).json({ message: 'Gagal memuat pengaturan.' });
  }
}

export async function updateSettings(req, res) {
  const updates = req.body?.settings;
  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ message: 'Payload pengaturan tidak valid.' });
  }

  const conn = await pool.getConnection();
  try {
    const [[cabang]] = await conn.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
    const cabangId = req.user?.cabangId || cabang?.id || 1;

    await conn.beginTransaction();
    for (const [kunci, nilai] of Object.entries(updates)) {
      await conn.query(
        `INSERT INTO pengaturan_aplikasi (cabang_id, kunci, nilai)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
        [cabangId, kunci, String(nilai ?? '')]
      );
    }
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'pengaturan',
      aksi: 'UBAH',
      tipeEntitas: 'pengaturan_aplikasi',
      keterangan: `Memperbarui ${Object.keys(updates).length} pengaturan branding/terminologi`,
      dataBaru: updates,
    });

    return res.json({ message: 'Pengaturan berhasil disimpan!' });
  } catch (err) {
    await conn.rollback();
    console.error('[SETTINGS] updateSettings:', err);
    return res.status(500).json({ message: 'Gagal menyimpan pengaturan.' });
  } finally {
    conn.release();
  }
}

// --- JURNAL MENGAJAR DIGITAL ---
export async function listJurnalMengajar(req, res) {
  try {
    const skWhere = req.activeBranchId ? `WHERE sk.cabang_id = ${Number(req.activeBranchId)}` : '';
    const [rows] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.waktu_selesai, sk.status, sk.catatan,
              m.nama AS nama_mapel, s.nama_lengkap AS nama_siswa,
              ta.nama_lengkap AS nama_tutor
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       ${skWhere}
       ORDER BY sk.waktu_mulai DESC
       LIMIT 100`
    );
    return res.json({ sesi: rows });
  } catch (err) {
    console.error('[JURNAL] list:', err);
    return res.status(500).json({ message: 'Gagal memuat jurnal mengajar.' });
  }
}

export async function saveJurnalMengajar(req, res) {
  const id = Number(req.params.id);
  const { catatan, tandai_selesai } = req.body || {};
  if (!catatan || !catatan.trim()) {
    return res.status(400).json({ message: 'Catatan topik & evaluasi materi wajib diisi.' });
  }

  try {
    const statusSql = tandai_selesai ? ", status = 'selesai'" : '';
    await pool.query(`UPDATE sesi_kelas SET catatan = ?${statusSql} WHERE id = ?`, [catatan.trim(), id]);

    await recordAuditLog({
      req,
      modul: 'jurnal_mengajar',
      aksi: tandai_selesai ? 'SELESAI_JURNAL' : 'SIMPAN_JURNAL',
      tipeEntitas: 'sesi_kelas',
      idEntitas: id,
      keterangan: `Mengisi jurnal sesi #${id}: ${catatan.trim().slice(0, 80)}`,
    });

    return res.json({
      message: tandai_selesai
        ? 'Jurnal disimpan & sesi ditandai SELESAI!'
        : 'Catatan jurnal mengajar disimpan.',
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menyimpan jurnal mengajar.' });
  }
}

// --- TO-DO & FOLLOW-UP HUB ---
export async function getTodoHub(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const pAnd = bId ? ` AND cabang_id = ${bId}` : '';
    const skAnd = bId ? ` AND sk.cabang_id = ${bId}` : '';
    const tAnd = bId ? ` AND t.cabang_id = ${bId}` : '';

    const [prospek] = await pool.query(
      `SELECT id, nama_lengkap, telepon, tahap, minat_mapel FROM prospek WHERE tahap NOT IN ('bergabung','batal')${pAnd} ORDER BY id DESC LIMIT 10`
    );
    const [pengganti] = await pool.query(
      `SELECT pp.id, pp.alasan, m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor_asal
       FROM pengajuan_pengganti pp
       JOIN sesi_kelas sk ON sk.id = pp.sesi_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor ta ON ta.id = pp.tutor_asal_id
       WHERE pp.status = 'menunggu'${skAnd}
       ORDER BY pp.id DESC LIMIT 10`
    );

    await ensureIzinTutorTable();
    const izinAnd = bId ? ` AND it.cabang_id = ${bId}` : '';
    const [izinTutor] = await pool.query(
      `SELECT it.id, it.jenis, it.alasan, it.tanggal_izin, t.nama_lengkap AS nama_tutor
       FROM izin_tutor it
       JOIN tutor t ON t.id = it.tutor_id
       WHERE it.status = 'menunggu'${izinAnd}
       ORDER BY it.id DESC LIMIT 10`
    );

    const [tagihan] = await pool.query(
      `SELECT t.id, t.nomor_tagihan, t.total_tagihan, t.total_dibayar, t.jatuh_tempo, s.nama_lengkap AS nama_siswa
       FROM tagihan t
       JOIN siswa s ON s.id = t.siswa_id
       WHERE t.status IN ('belum_lunas','sebagian')${tAnd}
       ORDER BY t.jatuh_tempo ASC LIMIT 10`
    );

    return res.json({ prospek, pengganti, izinTutor, tagihan });
  } catch (err) {
    console.error('[TODO] hub:', err);
    return res.status(500).json({ message: 'Gagal memuat ringkasan tugas harian.' });
  }
}

async function buildStudentPortalPayload(siswaId) {
  const [[siswa]] = await pool.query(
    `SELECT s.id, s.pengguna_id, s.nis, s.nama_lengkap, s.email, s.telepon, s.telepon_wali,
            s.asal_sekolah, s.jenjang_kelas, s.kode_akses_wali, s.status,
            s.cohort_type, s.billing_reminder_type, s.report_frequency, s.kuota_sesi_bulanan,
            c.nama AS cabang_nama
     FROM siswa s
     LEFT JOIN cabang c ON c.id = s.cabang_id
     WHERE s.id = ? LIMIT 1`,
    [siswaId]
  );
  if (!siswa) return null;
  siswa.has_custom_password = Boolean(siswa.pengguna_id);

  const [sesi] = await pool.query(
    `SELECT sk.id, sk.tutor_aktual_id AS tutor_id, sk.waktu_mulai, sk.waktu_selesai, sk.status, sk.catatan,
            m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor
     FROM sesi_kelas sk
     JOIN mata_pelajaran m ON m.id = sk.mapel_id
     JOIN tutor ta ON ta.id = sk.tutor_aktual_id
     WHERE sk.siswa_id = ?
     ORDER BY sk.waktu_mulai DESC
     LIMIT 50`,
    [siswa.id]
  );

  let reviewedSesiIds = [];
  let myReviews = [];
  try {
    const [revRows] = await pool.query(
      `SELECT id, sesi_id, tutor_id, rating, komentar, dibuat_pada
       FROM ulasan_sesi
       WHERE siswa_id = ? AND arah_ulasan = 'siswa_ke_tutor'
       ORDER BY id DESC
       LIMIT 50`,
      [siswa.id]
    );
    myReviews = revRows;
    reviewedSesiIds = revRows.map((r) => r.sesi_id).filter(Boolean);
  } catch {
    reviewedSesiIds = [];
    myReviews = [];
  }

  let upcomingHolidays = [];
  try {
    await ensureHolidayEventSchema();
    const [holRows] = await pool.query(
      `SELECT hl.id, hl.tanggal, hl.nama_libur, hl.jenis, hl.jam_acara, hl.lokasi, hl.deskripsi, hl.sumber,
              (SELECT COUNT(*) FROM peserta_event_libur p2 WHERE p2.hari_libur_id = hl.id) AS jumlah_peserta,
              EXISTS(SELECT 1 FROM peserta_event_libur p3 WHERE p3.hari_libur_id = hl.id AND p3.siswa_id = ?) AS sudah_ikut
       FROM hari_libur hl
       WHERE hl.cabang_id = ? AND hl.tanggal >= CURDATE()
       ORDER BY hl.tanggal ASC
       LIMIT 6`,
      [siswa.id, siswa.cabang_id]
    );
    upcomingHolidays = holRows.map((h) => ({
      ...h,
      jumlah_peserta: Number(h.jumlah_peserta || 0),
      sudah_ikut: Boolean(h.sudah_ikut),
    }));
  } catch {
    upcomingHolidays = [];
  }

  const [tagihan] = await pool.query(
    `SELECT id, nomor_tagihan, total_tagihan, total_dibayar, jatuh_tempo, status
     FROM tagihan WHERE siswa_id = ? ORDER BY id DESC LIMIT 20`,
    [siswa.id]
  );

  let examResults = [];
  try {
    const [er] = await pool.query(
      `SELECT id, nomor_induk, nama_lengkap, nama_sesi, skala_listening, skala_structure,
              skala_reading, total_skor_toefl, level_cefr, submitted_at
       FROM exam_results
       WHERE (nomor_induk IS NOT NULL AND nomor_induk = ?)
          OR (email IS NOT NULL AND email = ?)
       ORDER BY submitted_at DESC, id DESC
       LIMIT 20`,
      [siswa.nis, siswa.email || '__none__']
    );
    examResults = er;
  } catch {
    examResults = [];
  }

  return { siswa, sesi, tagihan, examResults, reviewedSesiIds, myReviews, upcomingHolidays };
}

// --- PORTAL MANDIRI SISWA / WALI (Kode Akses 6 Digit) ---
export async function getStudentPortal(req, res) {
  const code = String(req.body?.kode_akses || '').trim();
  if (!/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Masukkan tepat 6 digit kode akses wali.' });
  }

  try {
    const [[row]] = await pool.query(
      'SELECT id FROM siswa WHERE kode_akses_wali = ? LIMIT 1',
      [code]
    );
    if (!row) {
      return res.status(404).json({ message: 'Kode akses tidak ditemukan.' });
    }

    const payload = await buildStudentPortalPayload(row.id);
    return res.json(payload);
  } catch (err) {
    console.error('[PORTAL] getStudentPortal:', err);
    return res.status(500).json({ message: 'Gagal memuat portal siswa.' });
  }
}

export async function loginStudentPortal(req, res) {
  const identifier = String(req.body?.identifier || req.body?.email || '').trim();
  const kodeAkses = String(req.body?.kode_akses || req.body?.password || '').trim();

  if (!kodeAkses) {
    return res.status(400).json({ success: false, message: 'Kata sandi atau Kode Akses Wali wajib diisi.' });
  }

  const secret = process.env.JWT_SECRET || 'edua_jwt_secret_change_me_in_production_2026';

  try {
    // 1. Cek apakah login milik Tutor (Email / NIP + kata sandi dari pengguna)
    if (identifier) {
      const [[tutorRow]] = await pool.query(
        `SELECT t.id AS tutor_id, t.cabang_id, t.nip, t.nama_lengkap, t.email, t.status_aktif AS tutor_aktif,
                p.id AS pengguna_id, p.kata_sandi, p.status_aktif AS user_aktif
         FROM tutor t
         JOIN pengguna p ON p.id = t.pengguna_id
         WHERE (LOWER(t.email) = LOWER(?) OR LOWER(p.email) = LOWER(?) OR t.nip = ?)
         LIMIT 1`,
        [identifier, identifier, identifier]
      );
      if (tutorRow && tutorRow.tutor_aktif && tutorRow.user_aktif) {
        const matchTutorPass = await bcrypt.compare(kodeAkses, tutorRow.kata_sandi);
        if (matchTutorPass) {
          await pool.query('UPDATE pengguna SET login_terakhir = NOW() WHERE id = ?', [tutorRow.pengguna_id]);
          const token = jwt.sign(
            {
              sub: tutorRow.pengguna_id,
              tutorId: tutorRow.tutor_id,
              role: 'tutor',
              cabangId: tutorRow.cabang_id,
              nama: tutorRow.nama_lengkap,
            },
            secret,
            { expiresIn: '7d' }
          );
          return res.json({
            success: true,
            token,
            user: {
              id: tutorRow.tutor_id,
              nip: tutorRow.nip,
              nama_lengkap: tutorRow.nama_lengkap,
              email: tutorRow.email,
              peran: 'tutor',
            },
          });
        }
      }
    }

    // 2. Cek apakah login milik Siswa / Orang Tua
    let siswaRow = null;
    if (/^\d{6}$/.test(kodeAkses) && !identifier) {
      const [[s]] = await pool.query(
        'SELECT id, nis, nama_lengkap, email, telepon, jenjang_kelas, status FROM siswa WHERE kode_akses_wali = ? LIMIT 1',
        [kodeAkses]
      );
      siswaRow = s || null;
    } else if (identifier) {
      const [candidates] = await pool.query(
        `SELECT s.id, s.nis, s.nama_lengkap, s.email, s.telepon, s.jenjang_kelas, s.kode_akses_wali, s.status,
                p.kata_sandi
         FROM siswa s
         LEFT JOIN pengguna p ON p.id = s.pengguna_id
         WHERE LOWER(s.email) = LOWER(?) OR s.nis = ?
         ORDER BY s.id DESC`,
        [identifier, identifier]
      );
      for (const s of candidates) {
        const matchCode = s.kode_akses_wali && s.kode_akses_wali === kodeAkses;
        const matchPass = s.kata_sandi ? await bcrypt.compare(kodeAkses, s.kata_sandi) : false;
        if (matchCode || matchPass) {
          siswaRow = s;
          break;
        }
      }
    }

    if (!siswaRow) {
      return res.status(401).json({
        success: false,
        message: 'Username/Email atau kata sandi tidak cocok.',
      });
    }

    const token = jwt.sign(
      { sub: siswaRow.id, role: 'siswa', nis: siswaRow.nis, nama: siswaRow.nama_lengkap },
      secret,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: siswaRow.id,
        nis: siswaRow.nis,
        nama_lengkap: siswaRow.nama_lengkap,
        email: siswaRow.email,
        peran: 'siswa',
      },
    });
  } catch (err) {
    console.error('[PORTAL] loginStudentPortal:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses login portal.' });
  }
}

export async function getUnifiedStudentPortal(req, res) {
  if (req.user?.role !== 'siswa' || !req.user?.sub) {
    return res.status(403).json({ success: false, message: 'Akses khusus portal siswa/orang tua.' });
  }
  try {
    const payload = await buildStudentPortalPayload(req.user.sub);
    if (!payload) {
      return res.status(404).json({ success: false, message: 'Data siswa tidak ditemukan.' });
    }
    return res.json({ success: true, ...payload });
  } catch (err) {
    console.error('[PORTAL] getUnifiedStudentPortal:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat data portal siswa.' });
  }
}

export async function updateStudentPortalProfile(req, res) {
  if (req.user?.role !== 'siswa' || !req.user?.sub) {
    return res.status(403).json({ success: false, message: 'Akses khusus portal siswa/orang tua.' });
  }

  const { nama_lengkap, telepon, jenjang, nama_ortu } = req.body || {};
  if (!nama_lengkap || !String(nama_lengkap).trim()) {
    return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
  }

  try {
    await pool.query(
      `UPDATE siswa
       SET nama_lengkap = ?, telepon = ?, jenjang_kelas = ?, telepon_wali = ?
       WHERE id = ?`,
      [
        String(nama_lengkap).trim(),
        telepon ? String(telepon).trim() : null,
        jenjang ? String(jenjang).trim() : null,
        nama_ortu ? String(nama_ortu).trim() : null,
        req.user.sub,
      ]
    );
    return res.json({ success: true, message: 'Profil siswa berhasil diperbarui di EduA Management.' });
  } catch (err) {
    console.error('[PORTAL] updateStudentPortalProfile:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil siswa.' });
  }
}

export async function changeStudentPortalPassword(req, res) {
  if (req.user?.role !== 'siswa' || !req.user?.sub) {
    return res.status(403).json({ success: false, message: 'Akses khusus portal siswa/orang tua.' });
  }

  const newPassword = String(req.body?.new_password || '').trim();
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Kata sandi baru minimal 6 karakter.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[siswa]] = await conn.query(
      'SELECT id, cabang_id, pengguna_id, nis, nama_lengkap, email, telepon FROM siswa WHERE id = ? LIMIT 1',
      [req.user.sub]
    );
    if (!siswa) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Data siswa tidak ditemukan.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    if (siswa.pengguna_id) {
      await conn.query('UPDATE pengguna SET kata_sandi = ? WHERE id = ?', [hash, siswa.pengguna_id]);
    } else {
      const [[roleRow]] = await conn.query("SELECT id FROM peran WHERE kode = 'siswa' LIMIT 1");
      let peranId = roleRow?.id;
      if (!peranId) {
        const [insRole] = await conn.query(
          "INSERT INTO peran (kode, nama, deskripsi, peran_sistem) VALUES ('siswa', 'Siswa / Wali', 'Akun portal siswa dan orang tua', 1)"
        );
        peranId = insRole.insertId;
      }

      const fallbackEmail = (siswa.email && siswa.email.trim()) || `${siswa.nis.toLowerCase()}@edua.local`;
      const [[existingUser]] = await conn.query('SELECT id FROM pengguna WHERE email = ? LIMIT 1', [fallbackEmail]);

      let penggunaId = existingUser?.id;
      if (penggunaId) {
        await conn.query('UPDATE pengguna SET kata_sandi = ? WHERE id = ?', [hash, penggunaId]);
      } else {
        const [insUser] = await conn.query(
          `INSERT INTO pengguna (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'non_pegawai', 1)`,
          [siswa.cabang_id, peranId, siswa.nis, siswa.nama_lengkap, fallbackEmail, siswa.telepon || null, hash]
        );
        penggunaId = insUser.insertId;
      }

      await conn.query('UPDATE siswa SET pengguna_id = ? WHERE id = ?', [penggunaId, siswa.id]);
    }

    await conn.commit();
    return res.json({
      success: true,
      message: 'Kata sandi berhasil disimpan! Anda bisa login memakai Email/NIS + kata sandi baru.',
    });
  } catch (err) {
    await conn.rollback();
    console.error('[PORTAL] changeStudentPortalPassword:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan kata sandi.' });
  } finally {
    conn.release();
  }
}

function escapeSqlValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (val instanceof Date) {
    return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
  }
  if (Buffer.isBuffer(val)) {
    return `0x${val.toString('hex')}`;
  }
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
  return `'${str
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "''")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')}'`;
}

export async function backupManagementDatabase(req, res) {
  const dbName = process.env.DB_NAME || 'edua_management';
  try {
    const [tables] = await pool.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
    let sqlDump = `-- =====================================================\n`;
    sqlDump += `-- EduA Management Database Backup (${dbName})\n`;
    sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
    sqlDump += `-- =====================================================\n\n`;
    sqlDump += `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
    sqlDump += `USE \`${dbName}\`;\n\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n\n`;

    for (const t of tables) {
      const tableName = Object.values(t)[0];
      const [createRows] = await pool.query(`SHOW CREATE TABLE \`${tableName}\``);
      const createSql = createRows[0]?.['Create Table'];
      if (!createSql) continue;

      sqlDump += `-- -----------------------------------------------------\n`;
      sqlDump += `-- Table structure for \`${tableName}\`\n`;
      sqlDump += `-- -----------------------------------------------------\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      sqlDump += `${createSql};\n\n`;

      const [rows] = await pool.query(`SELECT * FROM \`${tableName}\``);
      if (rows.length > 0) {
        sqlDump += `-- Dumping data for \`${tableName}\` (${rows.length} rows)\n`;
        const keys = Object.keys(rows[0])
          .map((k) => `\`${k}\``)
          .join(', ');
        for (const row of rows) {
          const vals = Object.values(row).map(escapeSqlValue).join(', ');
          sqlDump += `INSERT INTO \`${tableName}\` (${keys}) VALUES (${vals});\n`;
        }
        sqlDump += `\n`;
      }
    }

    sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

    await recordAuditLog({
      req,
      modul: 'sistem',
      aksi: 'BACKUP_DB',
      tipeEntitas: 'database',
      keterangan: `Owner mengunduh backup SQL (${tables.length} tabel)`,
    });

    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="edua_management_${stamp}.sql"`);
    return res.send(sqlDump);
  } catch (err) {
    console.error('[BACKUP] backupManagementDatabase:', err);
    return res.status(500).json({ message: 'Gagal membuat file backup SQL.' });
  }
}

// --- MANAJEMEN PENGGUNA & GANTI PASSWORD ---
import bcrypt from 'bcryptjs';

export async function listPengguna(_req, res) {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.nama_lengkap, u.email, u.telepon, u.status_kepegawaian, u.status_aktif, u.login_terakhir,
              r.nama AS nama_peran, r.kode AS kode_peran, c.nama AS nama_cabang
       FROM pengguna u
       JOIN peran r ON r.id = u.peran_id
       LEFT JOIN cabang c ON c.id = u.cabang_id
       ORDER BY u.id ASC`
    );
    const [roles] = await pool.query('SELECT id, kode, nama FROM peran ORDER BY id ASC');
    const [cabang] = await pool.query('SELECT id, kode, nama FROM cabang WHERE status_aktif = 1 ORDER BY id ASC');
    return res.json({ users, roles, cabang });
  } catch (err) {
    console.error('[USERS] listPengguna:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar pengguna.' });
  }
}

export async function createPengguna(req, res) {
  const { nama_lengkap, email, telepon, password, peran_id, cabang_id, status_kepegawaian } = req.body || {};
  if (!nama_lengkap || !email || !password || !peran_id) {
    return res.status(400).json({ message: 'Nama, email, kata sandi, dan peran wajib diisi.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
  }

  try {
    const [[cabang]] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
    const finalCabangId = cabang_id ? Number(cabang_id) : (req.user?.cabangId || cabang?.id || 1);
    const hash = await bcrypt.hash(String(password), 10);
    const [result] = await pool.query(
      `INSERT INTO pengguna (cabang_id, peran_id, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [finalCabangId, Number(peran_id), nama_lengkap.trim(), email.trim().toLowerCase(), telepon || null, hash, status_kepegawaian || 'non_pegawai']
    );

    await recordAuditLog({
      req,
      modul: 'pengguna',
      aksi: 'TAMBAH',
      tipeEntitas: 'pengguna',
      idEntitas: result.insertId,
      keterangan: `Menambah pengguna ${nama_lengkap.trim()} (${email.trim()})`,
    });

    return res.status(201).json({ id: result.insertId, message: 'Pengguna berhasil ditambahkan!' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal menambahkan pengguna.' });
  }
}

export async function togglePengguna(req, res) {
  const id = Number(req.params.id);
  if (id === Number(req.user?.sub)) {
    return res.status(400).json({ message: 'Tidak dapat menonaktifkan akun sendiri.' });
  }
  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status_aktif FROM pengguna WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

    const next = row.status_aktif ? 0 : 1;
    await pool.query('UPDATE pengguna SET status_aktif = ? WHERE id = ?', [next, id]);
    await recordAuditLog({
      req,
      modul: 'pengguna',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'pengguna',
      idEntitas: id,
      keterangan: `Status pengguna ${row.nama_lengkap}: ${next ? 'Aktif' : 'Nonaktif'}`,
    });
    return res.json({ message: 'Status pengguna diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status pengguna.' });
  }
}

export async function changePassword(req, res) {
  const { password_lama, password_baru } = req.body || {};
  if (!password_lama || !password_baru || String(password_baru).length < 6) {
    return res.status(400).json({ message: 'Password lama wajib diisi dan password baru minimal 6 karakter.' });
  }
  try {
    const [[user]] = await pool.query('SELECT id, kata_sandi, nama_lengkap FROM pengguna WHERE id = ? LIMIT 1', [req.user.sub]);
    if (!user || !(await bcrypt.compare(String(password_lama), user.kata_sandi))) {
      return res.status(400).json({ message: 'Password lama tidak sesuai.' });
    }
    const hash = await bcrypt.hash(String(password_baru), 10);
    await pool.query('UPDATE pengguna SET kata_sandi = ? WHERE id = ?', [hash, user.id]);
    await recordAuditLog({
      req,
      modul: 'autentikasi',
      aksi: 'GANTI_PASSWORD',
      tipeEntitas: 'pengguna',
      idEntitas: user.id,
      keterangan: `${user.nama_lengkap} mengganti kata sandi akun`,
    });
    return res.json({ message: 'Kata sandi berhasil diperbarui!' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal mengganti kata sandi.' });
  }
}

export async function submitStudentReview(req, res) {
  if (req.user?.role !== 'siswa' || !req.user?.sub) {
    return res.status(403).json({ success: false, message: 'Akses khusus portal siswa/orang tua.' });
  }

  const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating) || 0)));
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Pilih rating 1 sampai 5 bintang.' });
  }

  const rawComment = String(req.body?.komentar || '').trim();
  const komentar = rawComment || `Memberikan ${rating} bintang untuk sesi pembelajaran.`;
  const sesiId = req.body?.sesi_id ? Number(req.body.sesi_id) : null;
  let tutorId = req.body?.tutor_id ? Number(req.body.tutor_id) : null;

  try {
    if (sesiId) {
      const [[sesiRow]] = await pool.query(
        'SELECT id, tutor_aktual_id FROM sesi_kelas WHERE id = ? AND siswa_id = ? LIMIT 1',
        [sesiId, req.user.sub]
      );
      if (!sesiRow) {
        return res.status(404).json({ success: false, message: 'Sesi pembelajaran tidak ditemukan.' });
      }
      if (!tutorId) tutorId = sesiRow.tutor_aktual_id;

      const [[existing]] = await pool.query(
        `SELECT id FROM ulasan_sesi WHERE siswa_id = ? AND sesi_id = ? AND arah_ulasan = 'siswa_ke_tutor' LIMIT 1`,
        [req.user.sub, sesiId]
      );
      if (existing) {
        await pool.query(
          'UPDATE ulasan_sesi SET rating = ?, komentar = ? WHERE id = ?',
          [rating, komentar, existing.id]
        );
        return res.json({ success: true, id: existing.id, message: 'Ulasan Anda berhasil diperbarui. Terima kasih!' });
      }
    }

    const [ins] = await pool.query(
      `INSERT INTO ulasan_sesi (sesi_id, siswa_id, tutor_id, arah_ulasan, rating, komentar)
       VALUES (?, ?, ?, 'siswa_ke_tutor', ?, ?)`,
      [sesiId, req.user.sub, tutorId || null, rating, komentar]
    );
    return res.status(201).json({
      success: true,
      id: ins.insertId,
      message: 'Terima kasih atas bintang dan ulasan Anda!',
    });
  } catch (err) {
    console.error('[PORTAL] submitStudentReview:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan ulasan.' });
  }
}

export async function getPublicReviews(_req, res) {
  try {
    const [reviews] = await pool.query(
      `SELECT u.id, u.rating, u.komentar, u.dibuat_pada,
              COALESCE(s.nama_lengkap, 'Siswa EduA') AS nama_siswa,
              COALESCE(s.jenjang_kelas, '') AS jenjang_siswa,
              COALESCE(t.nama_lengkap, '') AS nama_tutor
       FROM ulasan_sesi u
       LEFT JOIN siswa s ON s.id = u.siswa_id
       LEFT JOIN tutor t ON t.id = u.tutor_id
       WHERE u.arah_ulasan = 'siswa_ke_tutor'
       ORDER BY u.id DESC
       LIMIT 12`
    );
    const [[stats]] = await pool.query(
      `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(rating), 1), 0) AS average_rating
       FROM ulasan_sesi
       WHERE arah_ulasan = 'siswa_ke_tutor'`
    );
    return res.json({
      reviews,
      total: Number(stats?.total || 0),
      average_rating: Number(stats?.average_rating || 0),
    });
  } catch (err) {
    console.error('[PUBLIC] getPublicReviews:', err);
    return res.status(500).json({ reviews: [], total: 0, average_rating: 0 });
  }
}

export async function toggleHolidayEventRsvp(req, res) {
  if (req.user?.role !== 'siswa' || !req.user?.sub) {
    return res.status(403).json({ success: false, message: 'Akses khusus portal siswa/orang tua.' });
  }

  const holidayId = Number(req.params.id);
  if (!holidayId) {
    return res.status(400).json({ success: false, message: 'ID event tidak valid.' });
  }

  try {
    await ensureHolidayEventSchema();
    const [[holiday]] = await pool.query(
      'SELECT id, nama_libur, jenis FROM hari_libur WHERE id = ? LIMIT 1',
      [holidayId]
    );
    if (!holiday || holiday.jenis !== 'event_spesial') {
      return res.status(404).json({ success: false, message: 'Event spesial tidak ditemukan.' });
    }

    const [[existing]] = await pool.query(
      'SELECT id FROM peserta_event_libur WHERE hari_libur_id = ? AND siswa_id = ? LIMIT 1',
      [holidayId, req.user.sub]
    );

    if (existing) {
      await pool.query('DELETE FROM peserta_event_libur WHERE id = ?', [existing.id]);
      return res.json({
        success: true,
        joined: false,
        message: `Konfirmasi kehadiran untuk "${holiday.nama_libur}" dibatalkan.`,
      });
    }

    await pool.query(
      'INSERT INTO peserta_event_libur (hari_libur_id, siswa_id) VALUES (?, ?)',
      [holidayId, req.user.sub]
    );
    return res.status(201).json({
      success: true,
      joined: true,
      message: `Keren! Anda terdaftar ikut "${holiday.nama_libur}". Sampai jumpa!`,
    });
  } catch (err) {
    console.error('[PORTAL] toggleHolidayEventRsvp:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses konfirmasi event.' });
  }
}
