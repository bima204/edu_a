import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';
import bcrypt from 'bcryptjs';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

// --- SISWA ---
export async function listSiswa(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    const status = String(req.query.status || '').trim();
    const cohort = String(req.query.cohort || '').trim().toUpperCase();
    const params = [];
    const clauses = [];

    if (req.activeBranchId) {
      clauses.push('s.cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (q) {
      clauses.push('(s.nama_lengkap LIKE ? OR s.nis LIKE ? OR s.telepon LIKE ? OR s.telepon_wali LIKE ? OR s.asal_sekolah LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like, like);
    }
    if (status) {
      clauses.push('s.status = ?');
      params.push(status);
    }
    if (cohort === 'LEGACY' || cohort === 'NEW') {
      clauses.push('s.cohort_type = ?');
      params.push(cohort);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT s.id, s.nis, s.pengguna_id, p.email AS account_email, s.nama_lengkap, s.telepon, s.telepon_wali,
              s.nama_ortu, s.email, s.asal_sekolah, s.jenjang_kelas, s.program_minat,
              s.kode_akses_wali, s.status, s.cohort_type, s.is_legacy, s.billing_reminder_type,
              s.report_frequency, s.tipe_kelas_utama, s.kuota_sesi_bulanan, s.dibuat_pada
       FROM siswa s
       LEFT JOIN pengguna p ON p.id = s.pengguna_id
       ${where} ORDER BY s.id DESC`,
      params
    );
    return res.json({ siswa: rows });
  } catch (err) {
    console.error('[SISWA] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data siswa.' });
  }
}

export async function createSiswa(req, res) {
  const {
    nama_lengkap,
    nis,
    telepon,
    telepon_wali,
    nama_ortu,
    email,
    asal_sekolah,
    jenjang_kelas,
    program_minat,
    status,
    cohort_type,
    billing_reminder_type,
    report_frequency,
    tipe_kelas_utama,
    kuota_sesi_bulanan,
  } = req.body || {};
  if (!nama_lengkap || !nama_lengkap.trim()) {
    return res.status(400).json({ message: 'Nama lengkap siswa wajib diisi.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const finalNis = (nis && nis.trim()) || `EDU-${Date.now().toString().slice(-6)}`;
    const finalCohort = cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW';
    const isLegacy = finalCohort === 'LEGACY' ? 1 : 0;
    const kodeWali = finalCohort === 'LEGACY' ? null : String(Math.floor(100000 + Math.random() * 900000));
    const reminderType = ['AWAL_BULAN', 'AKHIR_BULAN', 'MANUAL'].includes(billing_reminder_type)
      ? billing_reminder_type
      : 'AWAL_BULAN';
    const reportFreq = ['MINGGUAN', 'PER_SEMESTER'].includes(report_frequency)
      ? report_frequency
      : 'MINGGUAN';
    const tipeKelas = ['REGULER', 'PRIVATE'].includes(tipe_kelas_utama) ? tipe_kelas_utama : 'REGULER';
    const kuota = Math.max(1, Number(kuota_sesi_bulanan || 8));

    const [result] = await pool.query(
      `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, nama_ortu, email, asal_sekolah, jenjang_kelas, program_minat, kode_akses_wali, status, cohort_type, is_legacy, billing_reminder_type, report_frequency, tipe_kelas_utama, kuota_sesi_bulanan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cabangId,
        finalNis,
        nama_lengkap.trim(),
        telepon || null,
        telepon_wali || null,
        nama_ortu || null,
        email || null,
        asal_sekolah || null,
        jenjang_kelas || null,
        program_minat || null,
        kodeWali,
        status || 'aktif',
        finalCohort,
        isLegacy,
        reminderType,
        reportFreq,
        tipeKelas,
        kuota,
      ]
    );

    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'TAMBAH',
      tipeEntitas: 'siswa',
      idEntitas: result.insertId,
      keterangan: `Menambah siswa ${nama_lengkap.trim()} (NIS: ${finalNis})`,
      dataBaru: { nis: finalNis, nama_lengkap: nama_lengkap.trim(), status: status || 'aktif' },
    });

    return res.status(201).json({ id: result.insertId, nis: finalNis, message: 'Siswa berhasil ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'NIS sudah terdaftar. Gunakan NIS lain.' });
    }
    console.error('[SISWA] create:', err);
    return res.status(500).json({ message: 'Gagal menambahkan siswa.' });
  }
}

export async function updateSiswa(req, res) {
  const id = Number(req.params.id);
  const {
    nama_lengkap,
    telepon,
    telepon_wali,
    nama_ortu,
    email,
    asal_sekolah,
    jenjang_kelas,
    program_minat,
    cohort_type,
    billing_reminder_type,
    report_frequency,
    tipe_kelas_utama,
    kuota_sesi_bulanan,
  } = req.body || {};

  if (!nama_lengkap || !String(nama_lengkap).trim()) {
    return res.status(400).json({ message: 'Nama lengkap siswa wajib diisi.' });
  }

  try {
    const [[row]] = await pool.query('SELECT * FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    const nextCohort = ['LEGACY', 'NEW'].includes(cohort_type) ? cohort_type : row.cohort_type;
    const nextReminder = ['AWAL_BULAN', 'AKHIR_BULAN', 'MANUAL'].includes(billing_reminder_type)
      ? billing_reminder_type
      : row.billing_reminder_type;
    const nextReport = ['MINGGUAN', 'PER_SEMESTER'].includes(report_frequency)
      ? report_frequency
      : row.report_frequency;
    const nextTipe = ['REGULER', 'PRIVATE'].includes(tipe_kelas_utama)
      ? tipe_kelas_utama
      : row.tipe_kelas_utama;
    const nextKuota =
      kuota_sesi_bulanan !== undefined ? Math.max(1, Number(kuota_sesi_bulanan)) : row.kuota_sesi_bulanan;

    await pool.query(
      `UPDATE siswa
       SET nama_lengkap = ?,
           telepon = ?,
           telepon_wali = ?,
           nama_ortu = ?,
           email = ?,
           asal_sekolah = ?,
           jenjang_kelas = ?,
           program_minat = ?,
           cohort_type = ?,
           is_legacy = ?,
           billing_reminder_type = ?,
           report_frequency = ?,
           tipe_kelas_utama = ?,
           kuota_sesi_bulanan = ?
       WHERE id = ?`,
      [
        String(nama_lengkap).trim(),
        telepon !== undefined ? String(telepon || '').trim() || null : row.telepon,
        telepon_wali !== undefined ? String(telepon_wali || '').trim() || null : row.telepon_wali,
        nama_ortu !== undefined ? String(nama_ortu || '').trim() || null : row.nama_ortu,
        email !== undefined ? String(email || '').trim() || null : row.email,
        asal_sekolah !== undefined ? String(asal_sekolah || '').trim() || null : row.asal_sekolah,
        jenjang_kelas !== undefined ? String(jenjang_kelas || '').trim() || null : row.jenjang_kelas,
        program_minat !== undefined ? String(program_minat || '').trim() || null : row.program_minat,
        nextCohort,
        nextCohort === 'LEGACY' ? 1 : 0,
        nextReminder,
        nextReport,
        nextTipe,
        nextKuota,
        id,
      ]
    );

    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'UBAH',
      tipeEntitas: 'siswa',
      idEntitas: id,
      keterangan: `Memperbarui data kontak & profil siswa ${String(nama_lengkap).trim()}`,
    });

    return res.json({ message: 'Data siswa berhasil diperbarui & tersinkron ke WA.' });
  } catch (err) {
    console.error('[SISWA] update:', err);
    return res.status(500).json({ message: 'Gagal memperbarui data siswa.' });
  }
}

export async function updateSiswaStatus(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ['aktif', 'cuti', 'alumni', 'nonaktif'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Status siswa tidak valid.' });
  }

  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    await pool.query('UPDATE siswa SET status = ? WHERE id = ?', [status, id]);
    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'siswa',
      idEntitas: id,
      keterangan: `Status siswa ${row.nama_lengkap}: ${row.status} → ${status}`,
      dataLama: { status: row.status },
      dataBaru: { status },
    });
    return res.json({ message: 'Status siswa diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status siswa.' });
  }
}

export async function deleteSiswa(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    await pool.query('DELETE FROM siswa WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'HAPUS',
      tipeEntitas: 'siswa',
      idEntitas: id,
      keterangan: `Menghapus siswa ${row.nama_lengkap} (NIS: ${row.nis})`,
      dataLama: row,
    });
    return res.json({ message: 'Siswa berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Siswa masih terkait jadwal/tagihan sehingga tidak dapat dihapus.' });
  }
}

export async function updateSiswaPrefs(req, res) {
  const id = Number(req.params.id);
  const {
    cohort_type,
    billing_reminder_type,
    report_frequency,
    tipe_kelas_utama,
    kuota_sesi_bulanan,
    jenjang_kelas,
    telepon_wali,
  } = req.body || {};

  try {
    const [[row]] = await pool.query('SELECT * FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    const nextCohort = ['LEGACY', 'NEW'].includes(cohort_type) ? cohort_type : row.cohort_type;
    const nextReminder = ['AWAL_BULAN', 'AKHIR_BULAN', 'MANUAL'].includes(billing_reminder_type)
      ? billing_reminder_type
      : row.billing_reminder_type;
    const nextReport = ['MINGGUAN', 'PER_SEMESTER'].includes(report_frequency)
      ? report_frequency
      : row.report_frequency;
    const nextTipe = ['REGULER', 'PRIVATE'].includes(tipe_kelas_utama)
      ? tipe_kelas_utama
      : row.tipe_kelas_utama;
    const nextKuota = kuota_sesi_bulanan !== undefined ? Math.max(1, Number(kuota_sesi_bulanan)) : row.kuota_sesi_bulanan;

    await pool.query(
      `UPDATE siswa
       SET cohort_type = ?, is_legacy = ?, billing_reminder_type = ?, report_frequency = ?,
           tipe_kelas_utama = ?, kuota_sesi_bulanan = ?,
           jenjang_kelas = COALESCE(NULLIF(?, ''), jenjang_kelas),
           telepon_wali = COALESCE(NULLIF(?, ''), telepon_wali)
       WHERE id = ?`,
      [
        nextCohort,
        nextCohort === 'LEGACY' ? 1 : 0,
        nextReminder,
        nextReport,
        nextTipe,
        nextKuota,
        jenjang_kelas || '',
        telepon_wali || '',
        id,
      ]
    );

    return res.json({ message: 'Preferensi & cohort siswa diperbarui.' });
  } catch (err) {
    console.error('[SISWA] updatePrefs:', err);
    return res.status(500).json({ message: 'Gagal memperbarui preferensi siswa.' });
  }
}

async function ensureSiswaRole(conn) {
  const [[existing]] = await conn.query("SELECT id FROM peran WHERE kode = 'siswa' LIMIT 1");
  if (existing?.id) return existing.id;
  const [ins] = await conn.query(
    "INSERT INTO peran (kode, nama, deskripsi, peran_sistem) VALUES ('siswa', 'Siswa', 'Portal Siswa / Orang Tua EduA', 1)"
  );
  return ins.insertId;
}

export async function setSiswaAccountPassword(req, res) {
  const siswaId = Number(req.params.id);
  const newPassword = String(req.body?.kata_sandi || req.body?.password || '').trim();
  const newUsername = String(req.body?.email || req.body?.username || '').trim().toLowerCase();
  const newNis = String(req.body?.nis || '').trim();

  if (newPassword && newPassword.length < 5) {
    return res.status(400).json({ message: 'Kata sandi / kode akses minimal 5 karakter.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[siswa]] = await conn.query('SELECT * FROM siswa WHERE id = ? LIMIT 1', [siswaId]);
    if (!siswa) {
      await conn.rollback();
      return res.status(404).json({ message: 'Siswa tidak ditemukan.' });
    }

    const isCreating = !siswa.pengguna_id && !siswa.kode_akses_wali;
    if (!isCreating && !newPassword && !newUsername && !newNis) {
      await conn.rollback();
      return res.status(400).json({ message: 'Isi username/email, NIS, atau kata sandi baru yang ingin diperbarui.' });
    }

    const finalNis = newNis || siswa.nis;
    const finalEmail =
      newUsername || (siswa.email && siswa.email.trim().toLowerCase()) || `${finalNis.toLowerCase()}@siswa.edua.id`;
    const effectivePlainPass = newPassword || (isCreating ? '12345' : siswa.kode_akses_wali || '');

    if (newNis && newNis !== siswa.nis) {
      const [[dupNis]] = await conn.query('SELECT id FROM siswa WHERE nis = ? AND id <> ? LIMIT 1', [finalNis, siswa.id]);
      if (dupNis) {
        await conn.rollback();
        return res.status(409).json({ message: `NIS "${finalNis}" sudah dipakai siswa lain.` });
      }
    }

    const [[dupUser]] = await conn.query(
      'SELECT id FROM pengguna WHERE email = ? AND id <> COALESCE(?, 0) LIMIT 1',
      [finalEmail, siswa.pengguna_id || 0]
    );
    if (dupUser) {
      await conn.rollback();
      return res.status(409).json({ message: `Username / email "${finalEmail}" sudah dipakai akun lain.` });
    }

    let penggunaId = siswa.pengguna_id;
    const hash = effectivePlainPass ? await bcrypt.hash(effectivePlainPass, 10) : null;

    if (penggunaId) {
      if (hash) {
        await conn.query('UPDATE pengguna SET email = ?, kode_pegawai = ?, kata_sandi = ?, status_aktif = 1 WHERE id = ?', [
          finalEmail,
          finalNis,
          hash,
          penggunaId,
        ]);
      } else {
        await conn.query('UPDATE pengguna SET email = ?, kode_pegawai = ?, status_aktif = 1 WHERE id = ?', [
          finalEmail,
          finalNis,
          penggunaId,
        ]);
      }
    } else {
      const roleId = await ensureSiswaRole(conn);
      const effectiveHash = hash || (await bcrypt.hash('12345', 10));
      const [insUser] = await conn.query(
        `INSERT INTO pengguna (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'tidak_tetap', 1)`,
        [siswa.cabang_id, roleId, finalNis, siswa.nama_lengkap, finalEmail, siswa.telepon || siswa.telepon_wali || null, effectiveHash]
      );
      penggunaId = insUser.insertId;
    }

    await conn.query(
      `UPDATE siswa
       SET pengguna_id = ?,
           email = ?,
           nis = ?,
           kode_akses_wali = COALESCE(NULLIF(?, ''), kode_akses_wali)
       WHERE id = ?`,
      [penggunaId, finalEmail, finalNis, newPassword || (isCreating ? effectivePlainPass : ''), siswa.id]
    );

    await conn.commit();
    return res.json({
      message: isCreating
        ? `Akun dashboard siswa berhasil dibuat (${finalEmail} / sandi: ${effectivePlainPass}).`
        : `Akun dashboard siswa diperbarui (${finalEmail}${newPassword ? ' + sandi baru' : ''}).`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[SISWA] setAccount:', err);
    return res.status(500).json({ message: 'Gagal menyimpan akun dashboard siswa.' });
  } finally {
    conn.release();
  }
}

export async function bulkImportSiswa(req, res) {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (rows.length === 0) {
    return res.status(400).json({ message: 'Tidak ada baris data siswa untuk diimport.' });
  }

  const conn = await pool.getConnection();
  try {
    const cabangId = await getCabangId(req);
    const [existingRows] = await conn.query(
      'SELECT LOWER(nama_lengkap) AS nama_l, COALESCE(telepon_wali, "") AS tel_w, COALESCE(telepon, "") AS tel_s FROM siswa WHERE cabang_id = ?',
      [cabangId]
    );
    const existingKeys = new Set(
      existingRows.map((r) => `${r.nama_l.trim()}|${(r.tel_w || r.tel_s).replace(/\D/g, '')}`)
    );

    let imported = 0;
    const skipped = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i] || {};
      const nama = String(r.nama_lengkap || '').trim();
      const telWali = String(r.telepon_wali || '').trim();
      const telSiswa = String(r.telepon || '').trim();
      const cleanPhone = (telWali || telSiswa).replace(/\D/g, '');

      if (!nama || !cleanPhone) {
        skipped.push({ row: i + 1, nama: nama || '(Kosong)', reason: 'Nama atau No. HP Ortu/Siswa kosong' });
        continue;
      }

      const key = `${nama.toLowerCase()}|${cleanPhone}`;
      if (existingKeys.has(key)) {
        skipped.push({ row: i + 1, nama, reason: 'Duplikat (Nama + No. HP sudah terdaftar)' });
        continue;
      }
      existingKeys.add(key);

      const cohort = String(r.cohort_type || 'LEGACY').toUpperCase() === 'NEW' ? 'NEW' : 'LEGACY';
      const reminder = ['AWAL_BULAN', 'AKHIR_BULAN', 'MANUAL'].includes(String(r.billing_reminder_type || '').toUpperCase())
        ? String(r.billing_reminder_type).toUpperCase()
        : 'AWAL_BULAN';
      const reportFreq = ['MINGGUAN', 'PER_SEMESTER'].includes(String(r.report_frequency || '').toUpperCase())
        ? String(r.report_frequency).toUpperCase()
        : 'MINGGUAN';
      const tipeKelas = ['REGULER', 'PRIVATE'].includes(String(r.tipe_kelas_utama || '').toUpperCase())
        ? String(r.tipe_kelas_utama).toUpperCase()
        : 'REGULER';
      const kuota = Math.max(1, Number(r.kuota_sesi_bulanan || 8));
      const finalNis = String(r.nis || '').trim() || `EDU-${Date.now().toString().slice(-5)}${String(i).padStart(2, '0')}`;
      const kodeWali = String(Math.floor(100000 + Math.random() * 900000));

      await conn.query(
        `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, kode_akses_wali, status, cohort_type, is_legacy, billing_reminder_type, report_frequency, tipe_kelas_utama, kuota_sesi_bulanan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'aktif', ?, ?, ?, ?, ?, ?)`,
        [
          cabangId,
          finalNis,
          nama,
          telSiswa || null,
          telWali || telSiswa || null,
          r.email ? String(r.email).trim() : null,
          r.asal_sekolah ? String(r.asal_sekolah).trim() : null,
          r.jenjang_kelas ? String(r.jenjang_kelas).trim() : null,
          kodeWali,
          cohort,
          cohort === 'LEGACY' ? 1 : 0,
          reminder,
          reportFreq,
          tipeKelas,
          kuota,
        ]
      );
      imported++;
    }

    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'IMPORT_EXCEL',
      tipeEntitas: 'siswa',
      keterangan: `Import Excel siswa: ${imported} berhasil, ${skipped.length} dilewati.`,
    });

    return res.json({ imported, skipped, message: `${imported} siswa berhasil diimport (${skipped.length} dilewati).` });
  } catch (err) {
    console.error('[SISWA] bulkImport:', err);
    return res.status(500).json({ message: 'Gagal memproses import Excel siswa.' });
  } finally {
    conn.release();
  }
}

// --- TUTOR ---
export async function listTutor(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    const cohort = String(req.query.cohort || '').trim().toUpperCase();
    const params = [];
    const clauses = [];
    if (req.activeBranchId) {
      clauses.push('cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (q) {
      clauses.push('(nama_lengkap LIKE ? OR nip LIKE ? OR telepon LIKE ? OR email LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (cohort === 'LEGACY' || cohort === 'NEW') {
      clauses.push('cohort_type = ?');
      params.push(cohort);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT id, pengguna_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, cohort_type, is_legacy, status_aktif, dibuat_pada
       FROM tutor ${where} ORDER BY id DESC`,
      params
    );
    return res.json({ tutor: rows });
  } catch (err) {
    console.error('[TUTOR] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data tutor.' });
  }
}

async function ensureTutorRole(conn) {
  const [[existing]] = await conn.query("SELECT id FROM peran WHERE kode = 'tutor' LIMIT 1");
  if (existing?.id) return existing.id;
  const [ins] = await conn.query(
    "INSERT INTO peran (kode, nama, deskripsi, peran_sistem) VALUES ('tutor', 'Tutor', 'Pengajar / Tutor EduA', 1)"
  );
  return ins.insertId;
}

export async function createTutor(req, res) {
  const { nama_lengkap, nip, telepon, email, status_kepegawaian, tarif_per_sesi, kata_sandi, cohort_type } = req.body || {};
  if (!nama_lengkap || !nama_lengkap.trim()) {
    return res.status(400).json({ message: 'Nama lengkap tutor wajib diisi.' });
  }

  const tarif = Number(tarif_per_sesi || 0);
  if (Number.isNaN(tarif) || tarif < 0) {
    return res.status(400).json({ message: 'Tarif per sesi tidak boleh negatif.' });
  }

    const plainPass = kata_sandi ? String(kata_sandi).trim() : '';
    if (plainPass && plainPass.length < 6) {
      return res.status(400).json({ message: 'Kata sandi tutor minimal 6 karakter.' });
    }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const cabangId = await getCabangId(req);
    const finalNip = (nip && nip.trim()) || `TTR-${Date.now().toString().slice(-5)}`;
    const statusPegawai = ['tetap', 'kontrak', 'tidak_tetap'].includes(status_kepegawaian)
      ? status_kepegawaian
      : 'tidak_tetap';
    const cleanEmail = email ? String(email).trim().toLowerCase() : null;
    const finalCohort = cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW';
    const isLegacy = finalCohort === 'LEGACY' ? 1 : 0;

    const effectivePass = plainPass || 'edua123';
    const roleId = await ensureTutorRole(conn);
    const hash = await bcrypt.hash(effectivePass, 10);
    const loginEmail = cleanEmail || `${finalNip.toLowerCase()}@edua.local`;
    const [[dup]] = await conn.query('SELECT id FROM pengguna WHERE email = ? LIMIT 1', [loginEmail]);
    if (dup) {
      await conn.rollback();
      return res.status(409).json({ message: `Email / username ${loginEmail} sudah dipakai akun lain.` });
    }
    const [insUser] = await conn.query(
      `INSERT INTO pengguna (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [cabangId, roleId, finalNip, nama_lengkap.trim(), loginEmail, telepon || null, hash, statusPegawai]
    );
    const penggunaId = insUser.insertId;

    const [result] = await conn.query(
      `INSERT INTO tutor (cabang_id, pengguna_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, cohort_type, is_legacy, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [cabangId, penggunaId, finalNip, nama_lengkap.trim(), telepon || null, cleanEmail, statusPegawai, tarif, finalCohort, isLegacy]
    );
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'TAMBAH',
      tipeEntitas: 'tutor',
      idEntitas: result.insertId,
      keterangan: `Menambah tutor ${nama_lengkap.trim()} (${statusPegawai}, Rp ${tarif.toLocaleString('id-ID')}/sesi)`,
      dataBaru: { nip: finalNip, nama_lengkap: nama_lengkap.trim(), status_kepegawaian: statusPegawai, tarif_per_sesi: tarif, has_account: Boolean(penggunaId) },
    });

    return res.status(201).json({
      id: result.insertId,
      nip: finalNip,
      message: penggunaId
        ? 'Tutor & akun login portal berhasil dibuat.'
        : 'Tutor berhasil ditambahkan.',
    });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'NIP sudah terdaftar.' });
    }
    console.error('[TUTOR] create:', err);
    return res.status(500).json({ message: 'Gagal menambahkan tutor.' });
  } finally {
    conn.release();
  }
}

export async function setTutorAccountPassword(req, res) {
  const tutorId = Number(req.params.id);
  const newPassword = String(req.body?.kata_sandi || req.body?.password || '').trim();
  const newUsername = String(req.body?.email || req.body?.username || '').trim().toLowerCase();

  if (newPassword && newPassword.length < 6) {
    return res.status(400).json({ message: 'Kata sandi baru minimal 6 karakter.' });
  }
  if (!newPassword && !newUsername) {
    return res.status(400).json({ message: 'Isi username/email atau kata sandi baru yang ingin diperbarui.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[tutor]] = await conn.query('SELECT * FROM tutor WHERE id = ? LIMIT 1', [tutorId]);
    if (!tutor) {
      await conn.rollback();
      return res.status(404).json({ message: 'Tutor tidak ditemukan.' });
    }

    const finalLogin = newUsername || (tutor.email && tutor.email.trim()) || `${tutor.nip.toLowerCase()}@edua.local`;
    if (newUsername) {
      const [[dup]] = await conn.query(
        'SELECT id FROM pengguna WHERE email = ? AND id <> COALESCE(?, 0) LIMIT 1',
        [finalLogin, tutor.pengguna_id || 0]
      );
      if (dup) {
        await conn.rollback();
        return res.status(409).json({ message: `Username / email "${finalLogin}" sudah dipakai akun lain.` });
      }
      await conn.query('UPDATE tutor SET email = ? WHERE id = ?', [finalLogin, tutor.id]);
    }

    const hash = newPassword ? await bcrypt.hash(newPassword, 10) : null;
    if (tutor.pengguna_id) {
      if (hash && newUsername) {
        await conn.query('UPDATE pengguna SET email = ?, kata_sandi = ?, status_aktif = 1 WHERE id = ?', [
          finalLogin,
          hash,
          tutor.pengguna_id,
        ]);
      } else if (hash) {
        await conn.query('UPDATE pengguna SET kata_sandi = ?, status_aktif = 1 WHERE id = ?', [
          hash,
          tutor.pengguna_id,
        ]);
      } else if (newUsername) {
        await conn.query('UPDATE pengguna SET email = ?, status_aktif = 1 WHERE id = ?', [
          finalLogin,
          tutor.pengguna_id,
        ]);
      }
    } else {
      const roleId = await ensureTutorRole(conn);
      const effectiveHash = hash || (await bcrypt.hash('edua123', 10));
      const [[existingUser]] = await conn.query('SELECT id FROM pengguna WHERE email = ? LIMIT 1', [finalLogin]);

      let penggunaId = existingUser?.id;
      if (penggunaId) {
        await conn.query('UPDATE pengguna SET kata_sandi = ?, status_aktif = 1 WHERE id = ?', [effectiveHash, penggunaId]);
      } else {
        const [insUser] = await conn.query(
          `INSERT INTO pengguna (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            tutor.cabang_id,
            roleId,
            tutor.nip,
            tutor.nama_lengkap,
            finalLogin,
            tutor.telepon || null,
            effectiveHash,
            tutor.status_kepegawaian || 'tidak_tetap',
          ]
        );
        penggunaId = insUser.insertId;
      }
      await conn.query('UPDATE tutor SET pengguna_id = ? WHERE id = ?', [penggunaId, tutor.id]);
    }

    await conn.commit();
    return res.json({
      message: `Akun portal tutor ${tutor.nama_lengkap} diperbarui! Login pakai ${finalLogin}.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[TUTOR] setTutorAccountPassword:', err);
    return res.status(500).json({ message: 'Gagal memperbarui akun tutor.' });
  } finally {
    conn.release();
  }
}

export async function updateTutorTarif(req, res) {
  const tutorId = Number(req.params.id);
  const tarif = Number(req.body?.tarif_per_sesi);
  const statusPegawai = req.body?.status_kepegawaian;
  const applyToScheduled = req.body?.apply_to_scheduled !== false;

  if (Number.isNaN(tarif) || tarif < 0) {
    return res.status(400).json({ message: 'Tarif per sesi harus berupa angka >= 0.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[tutor]] = await conn.query('SELECT * FROM tutor WHERE id = ? LIMIT 1', [tutorId]);
    if (!tutor) {
      await conn.rollback();
      return res.status(404).json({ message: 'Tutor tidak ditemukan.' });
    }

    const nextStatus = ['tetap', 'kontrak', 'tidak_tetap'].includes(statusPegawai)
      ? statusPegawai
      : tutor.status_kepegawaian;
    const nextCohort = ['LEGACY', 'NEW'].includes(req.body?.cohort_type)
      ? req.body.cohort_type
      : tutor.cohort_type;

    await conn.query(
      'UPDATE tutor SET tarif_per_sesi = ?, status_kepegawaian = ?, cohort_type = ?, is_legacy = ? WHERE id = ?',
      [tarif, nextStatus, nextCohort, nextCohort === 'LEGACY' ? 1 : 0, tutorId]
    );

    let updatedSessions = 0;
    if (applyToScheduled) {
      const [sesiRes] = await conn.query(
        "UPDATE sesi_kelas SET nominal_honor = ? WHERE tutor_aktual_id = ? AND status = 'terjadwal'",
        [tarif, tutorId]
      );
      updatedSessions = sesiRes.affectedRows || 0;
    }

    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'UBAH_TARIF',
      tipeEntitas: 'tutor',
      idEntitas: tutorId,
      keterangan: `Tarif ${tutor.nama_lengkap}: Rp ${Number(tutor.tarif_per_sesi).toLocaleString('id-ID')} → Rp ${tarif.toLocaleString('id-ID')}/sesi`,
      dataLama: { tarif_per_sesi: tutor.tarif_per_sesi, status_kepegawaian: tutor.status_kepegawaian },
      dataBaru: { tarif_per_sesi: tarif, status_kepegawaian: nextStatus, updatedSessions },
    });

    return res.json({
      message: `Tarif ${tutor.nama_lengkap} diperbarui menjadi Rp ${tarif.toLocaleString('id-ID')}/sesi${
        updatedSessions > 0 ? ` (${updatedSessions} jadwal mendatang ikut disesuaikan)` : ''
      }.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[TUTOR] updateTutorTarif:', err);
    return res.status(500).json({ message: 'Gagal memperbarui tarif tutor.' });
  } finally {
    conn.release();
  }
}

export async function toggleTutorActive(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status_aktif FROM tutor WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tutor tidak ditemukan.' });

    const next = row.status_aktif ? 0 : 1;
    await pool.query('UPDATE tutor SET status_aktif = ? WHERE id = ?', [next, id]);
    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'tutor',
      idEntitas: id,
      keterangan: `Status tutor ${row.nama_lengkap}: ${next ? 'Aktif' : 'Nonaktif'}`,
    });
    return res.json({ status_aktif: next, message: 'Status tutor diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status tutor.' });
  }
}

export async function deleteTutor(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM tutor WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tutor tidak ditemukan.' });

    await pool.query('DELETE FROM tutor WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'HAPUS',
      tipeEntitas: 'tutor',
      idEntitas: id,
      keterangan: `Menghapus tutor ${row.nama_lengkap} (NIP: ${row.nip})`,
      dataLama: row,
    });
    return res.json({ message: 'Tutor berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Tutor masih terkait jadwal mengajar sehingga tidak dapat dihapus.' });
  }
}

export async function bulkImportTutor(req, res) {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (rows.length === 0) {
    return res.status(400).json({ message: 'Tidak ada baris data tutor untuk diimport.' });
  }

  const conn = await pool.getConnection();
  try {
    const cabangId = await getCabangId(req);
    const [existingRows] = await conn.query(
      'SELECT LOWER(nama_lengkap) AS nama_l, COALESCE(telepon, "") AS tel, COALESCE(LOWER(email), "") AS em, COALESCE(nip, "") AS nip FROM tutor WHERE cabang_id = ?',
      [cabangId]
    );
    const existingKeys = new Set(
      existingRows.map((r) => `${r.nama_l.trim()}|${r.tel.replace(/\D/g, '')}`)
    );
    const existingNips = new Set(existingRows.map((r) => r.nip).filter(Boolean));

    let imported = 0;
    const skipped = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i] || {};
      const nama = String(r.nama_lengkap || '').trim();
      const tel = String(r.telepon || '').trim();
      const cleanPhone = tel.replace(/\D/g, '');
      const nip = String(r.nip || '').trim() || `TTR-${Date.now().toString().slice(-4)}${String(i).padStart(2, '0')}`;

      if (!nama || !cleanPhone) {
        skipped.push({ row: i + 1, nama: nama || '(Kosong)', reason: 'Nama lengkap atau No. HP tutor kosong' });
        continue;
      }

      const key = `${nama.toLowerCase()}|${cleanPhone}`;
      if (existingKeys.has(key) || existingNips.has(nip)) {
        skipped.push({ row: i + 1, nama, reason: 'Duplikat (Nama + No. HP atau NIP sudah terdaftar)' });
        continue;
      }
      existingKeys.add(key);
      existingNips.add(nip);

      const cohort = String(r.cohort_type || 'LEGACY').toUpperCase() === 'NEW' ? 'NEW' : 'LEGACY';
      const statusPeg = ['tetap', 'kontrak', 'tidak_tetap'].includes(String(r.status_kepegawaian || '').toLowerCase())
        ? String(r.status_kepegawaian).toLowerCase()
        : 'tidak_tetap';
      const tarif = Math.max(0, Number(r.tarif_per_sesi || 0));

      await conn.query(
        `INSERT INTO tutor (cabang_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, cohort_type, is_legacy, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          cabangId,
          nip,
          nama,
          tel,
          r.email ? String(r.email).trim().toLowerCase() : null,
          statusPeg,
          tarif,
          cohort,
          cohort === 'LEGACY' ? 1 : 0,
        ]
      );
      imported++;
    }

    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'IMPORT_EXCEL',
      tipeEntitas: 'tutor',
      keterangan: `Import Excel tutor: ${imported} berhasil, ${skipped.length} dilewati.`,
    });

    return res.json({ imported, skipped, message: `${imported} tutor berhasil diimport (${skipped.length} dilewati).` });
  } catch (err) {
    console.error('[TUTOR] bulkImport:', err);
    return res.status(500).json({ message: 'Gagal memproses import Excel tutor.' });
  } finally {
    conn.release();
  }
}
