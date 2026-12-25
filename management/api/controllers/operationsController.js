import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

function mapJenjangBucket(raw) {
  const s = String(raw || '').toUpperCase();
  if (s.includes('SD')) return 'SD';
  if (s.includes('SMP') || s.includes('MTS')) return 'SMP';
  if (s.includes('SMA') || s.includes('SMK') || s.includes('MA') || s.includes('UTBK')) return 'SMA';
  return 'UMUM';
}

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// ============================================================================
// 1. MASTER TARIF SISWA & OVER-SESSION BILLING
// ============================================================================
export async function listMasterTarif(_req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM master_tarif_siswa ORDER BY cohort_type ASC, tipe_kelas ASC, FIELD(jenjang, "SD","SMP","SMA","UMUM")'
    );
    return res.json({ tarif: rows });
  } catch (err) {
    console.error('[MASTER_TARIF] list:', err);
    return res.status(500).json({ message: 'Gagal memuat master tarif siswa.' });
  }
}

export async function updateMasterTarif(req, res) {
  const id = Number(req.params.id);
  const { nama_tarif, kuota_sesi, frekuensi_mingguan, tarif_paket, tarif_extra_sesi, status_aktif } = req.body || {};
  try {
    await pool.query(
      `UPDATE master_tarif_siswa
       SET nama_tarif = COALESCE(NULLIF(?, ''), nama_tarif),
           kuota_sesi = COALESCE(?, kuota_sesi),
           frekuensi_mingguan = COALESCE(?, frekuensi_mingguan),
           tarif_paket = COALESCE(?, tarif_paket),
           tarif_extra_sesi = COALESCE(?, tarif_extra_sesi),
           status_aktif = COALESCE(?, status_aktif)
       WHERE id = ?`,
      [
        nama_tarif || '',
        kuota_sesi !== undefined ? Number(kuota_sesi) : null,
        frekuensi_mingguan !== undefined ? Number(frekuensi_mingguan) : null,
        tarif_paket !== undefined ? Number(tarif_paket) : null,
        tarif_extra_sesi !== undefined ? Number(tarif_extra_sesi) : null,
        status_aktif !== undefined ? (status_aktif ? 1 : 0) : null,
        id,
      ]
    );
    return res.json({ message: 'Master tarif berhasil diperbarui.' });
  } catch (err) {
    console.error('[MASTER_TARIF] update:', err);
    return res.status(500).json({ message: 'Gagal memperbarui master tarif.' });
  }
}

export async function generateMonthlyInvoices(req, res) {
  const periodeBulan = String(req.body?.periode_bulan || getCurrentMonth()).slice(0, 7);
  const targetExtra = req.body?.target_extra === 'NEXT' ? 'NEXT' : 'CURRENT';
  const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [tarifRows] = await conn.query('SELECT * FROM master_tarif_siswa WHERE status_aktif = 1');
    const tarifMap = new Map(
      tarifRows.map((t) => [`${t.cohort_type}|${t.tipe_kelas}|${t.jenjang}`, t])
    );

    const [students] = await conn.query(
      "SELECT * FROM siswa WHERE cabang_id = ? AND status = 'aktif'",
      [cabangId]
    );

    let generated = 0;
    for (const s of students) {
      const jenjang = mapJenjangBucket(s.jenjang_kelas);
      const cohort = s.cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW';
      const tipe = s.tipe_kelas_utama === 'PRIVATE' ? 'PRIVATE' : 'REGULER';
      const tarif =
        tarifMap.get(`${cohort}|${tipe}|${jenjang}`) ||
        tarifMap.get(`${cohort}|${tipe}|SD`) ||
        { kuota_sesi: 8, tarif_paket: 0, tarif_extra_sesi: 0 };

      // Hitung kehadiran bulan berjalan (gabungan sesi_kehadiran & sesi_kelas legacy)
      const [[attMulti]] = await conn.query(
        `SELECT COUNT(DISTINCT sk.id) AS total_hadir
         FROM sesi_kehadiran kh
         JOIN sesi_kelas sk ON sk.id = kh.sesi_id
         WHERE kh.siswa_id = ? AND kh.status_hadir = 'HADIR'
           AND DATE_FORMAT(sk.waktu_mulai, '%Y-%m') = ?`,
        [s.id, periodeBulan]
      );
      const [[attSingle]] = await conn.query(
        `SELECT COUNT(*) AS total_hadir
         FROM sesi_kelas sk
         WHERE sk.siswa_id = ? AND sk.status = 'selesai'
           AND DATE_FORMAT(sk.waktu_mulai, '%Y-%m') = ?
           AND NOT EXISTS (SELECT 1 FROM sesi_kehadiran kh WHERE kh.sesi_id = sk.id AND kh.siswa_id = ?)`,
        [s.id, periodeBulan, s.id]
      );

      const totalHadir = Number(attMulti?.total_hadir || 0) + Number(attSingle?.total_hadir || 0);
      const kuota = Number(s.kuota_sesi_bulanan || tarif.kuota_sesi || 8);
      const extraSession = Math.max(0, totalHadir - kuota);
      const baseAmount = Number(tarif.tarif_paket || 0);
      const extraCharge = extraSession * Number(tarif.tarif_extra_sesi || 0);

      const finalTotal = targetExtra === 'CURRENT' ? baseAmount + extraCharge : baseAmount;
      const nomor = `INV-${periodeBulan.replace('-', '')}-${String(s.id).padStart(4, '0')}`;

      const [[existing]] = await conn.query(
        'SELECT id FROM tagihan WHERE siswa_id = ? AND periode_bulan = ? LIMIT 1',
        [s.id, periodeBulan]
      );

      if (existing) {
        await conn.query(
          `UPDATE tagihan
           SET total_tagihan = ?, jumlah_hadir = ?, kuota_paket = ?, extra_session = ?, extra_charge = ?,
               catatan_tagihan = ?
           WHERE id = ? AND status != 'lunas'`,
          [
            finalTotal,
            totalHadir,
            kuota,
            extraSession,
            extraCharge,
            extraSession > 0
              ? `Kelebihan ${extraSession} sesi (${targetExtra === 'NEXT' ? 'ditagih bulan depan' : 'masuk bulan ini'})`
              : 'Sesuai kuota paket',
            existing.id,
          ]
        );
      } else {
        await conn.query(
          `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, total_tagihan, total_dibayar, jatuh_tempo, status, periode_bulan, jumlah_hadir, kuota_paket, extra_session, extra_charge, catatan_tagihan)
           VALUES (?, ?, ?, ?, 0, LAST_DAY(CONCAT(?, '-01')), 'belum_bayar', ?, ?, ?, ?, ?, ?)`,
          [
            cabangId,
            nomor,
            s.id,
            finalTotal,
            periodeBulan,
            periodeBulan,
            totalHadir,
            kuota,
            extraSession,
            extraCharge,
            extraSession > 0
              ? `Kelebihan ${extraSession} sesi (${targetExtra === 'NEXT' ? 'ditagih bulan depan' : 'masuk bulan ini'})`
              : 'Sesuai kuota paket',
          ]
        );
      }
      generated++;
    }

    await conn.commit();
    await recordAuditLog({
      req,
      modul: 'billing',
      aksi: 'GENERATE_BULANAN',
      tipeEntitas: 'tagihan',
      keterangan: `Generate tagihan bulanan ${periodeBulan}: ${generated} siswa diproses.`,
    });

    return res.json({
      generated,
      periode_bulan: periodeBulan,
      message: `${generated} draf tagihan bulan ${periodeBulan} berhasil dihitung.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[BILLING] generateMonthlyInvoices:', err);
    return res.status(500).json({ message: 'Gagal generate tagihan bulanan.' });
  } finally {
    conn.release();
  }
}

// ============================================================================
// 2. ROMBEL, JADWAL RUTIN, RESCHEDULE & KEHADIRAN MULTI-SISWA
// ============================================================================
export async function listRombel(req, res) {
  try {
    const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);
    const [rombels] = await pool.query(
      `SELECT r.*, t.nama_lengkap AS nama_tutor, mp.nama AS nama_mapel,
              (SELECT COUNT(*) FROM rombel_anggota ra WHERE ra.rombel_id = r.id) AS jumlah_siswa
       FROM rombel_kelas r
       LEFT JOIN tutor t ON t.id = r.tutor_id
       LEFT JOIN mata_pelajaran mp ON mp.id = r.mapel_id
       WHERE r.cabang_id = ?
       ORDER BY r.id DESC`,
      [cabangId]
    );
    const [anggota] = await pool.query(
      `SELECT ra.rombel_id, s.id AS siswa_id, s.nama_lengkap, s.jenjang_kelas, s.cohort_type
       FROM rombel_anggota ra
       JOIN siswa s ON s.id = ra.siswa_id`
    );
    const anggotaMap = {};
    for (const a of anggota) {
      if (!anggotaMap[a.rombel_id]) anggotaMap[a.rombel_id] = [];
      anggotaMap[a.rombel_id].push(a);
    }
    return res.json({
      rombel: rombels.map((r) => ({ ...r, anggota: anggotaMap[r.id] || [] })),
    });
  } catch (err) {
    console.error('[ROMBEL] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data rombel.' });
  }
}

export async function createRombel(req, res) {
  const { nama_rombel, jenjang, mapel_id, tutor_id, frekuensi_mingguan, ruangan_atau_link, siswa_ids } = req.body || {};
  if (!nama_rombel || !nama_rombel.trim()) {
    return res.status(400).json({ message: 'Nama rombel wajib diisi.' });
  }
  const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [ins] = await conn.query(
      `INSERT INTO rombel_kelas (cabang_id, nama_rombel, jenjang, mapel_id, tutor_id, frekuensi_mingguan, ruangan_atau_link)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        cabangId,
        nama_rombel.trim(),
        ['SD', 'SMP', 'SMA', 'UMUM'].includes(jenjang) ? jenjang : 'SD',
        mapel_id ? Number(mapel_id) : null,
        tutor_id ? Number(tutor_id) : null,
        Number(frekuensi_mingguan || 2),
        ruangan_atau_link || null,
      ]
    );
    const ids = Array.isArray(siswa_ids) ? siswa_ids.map(Number).filter(Boolean) : [];
    for (const sid of ids) {
      await conn.query('INSERT IGNORE INTO rombel_anggota (rombel_id, siswa_id) VALUES (?, ?)', [ins.insertId, sid]);
    }
    await conn.commit();
    return res.status(201).json({ id: ins.insertId, message: 'Rombel kelas berhasil dibuat.' });
  } catch (err) {
    await conn.rollback();
    console.error('[ROMBEL] create:', err);
    return res.status(500).json({ message: 'Gagal membuat rombel.' });
  } finally {
    conn.release();
  }
}

export async function deleteRombel(req, res) {
  const id = Number(req.params.id);
  try {
    await pool.query('DELETE FROM rombel_anggota WHERE rombel_id = ?', [id]);
    await pool.query('DELETE FROM rombel_kelas WHERE id = ?', [id]);
    return res.json({ message: 'Rombel berhasil dihapus.' });
  } catch {
    return res.status(500).json({ message: 'Gagal menghapus rombel.' });
  }
}

export async function listJadwalRutin(req, res) {
  try {
    const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);
    const [rows] = await pool.query(
      `SELECT j.*, r.nama_rombel, s.nama_lengkap AS nama_siswa, t.nama_lengkap AS nama_tutor, mp.nama AS nama_mapel
       FROM jadwal_rutin j
       LEFT JOIN rombel_kelas r ON r.id = j.rombel_id
       LEFT JOIN siswa s ON s.id = j.siswa_id
       LEFT JOIN tutor t ON t.id = j.tutor_id
       LEFT JOIN mata_pelajaran mp ON mp.id = j.mapel_id
       WHERE j.cabang_id = ?
       ORDER BY FIELD(j.hari, 'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'), j.jam_mulai ASC`,
      [cabangId]
    );
    return res.json({ jadwal_rutin: rows });
  } catch (err) {
    console.error('[JADWAL_RUTIN] list:', err);
    return res.status(500).json({ message: 'Gagal memuat jadwal rutin.' });
  }
}

export async function createJadwalRutin(req, res) {
  const { tipe_kelas, rombel_id, siswa_id, tutor_id, mapel_id, hari, jam_mulai, jam_selesai, lokasi, nama_lokasi } = req.body || {};
  if (!tutor_id || !hari || !jam_mulai || !jam_selesai) {
    return res.status(400).json({ message: 'Tutor, hari, dan jam wajib diisi.' });
  }
  const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);
  try {
    const [ins] = await pool.query(
      `INSERT INTO jadwal_rutin (cabang_id, tipe_kelas, rombel_id, siswa_id, tutor_id, mapel_id, hari, jam_mulai, jam_selesai, lokasi, nama_lokasi)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cabangId,
        tipe_kelas === 'PRIVATE' ? 'PRIVATE' : 'REGULER',
        rombel_id ? Number(rombel_id) : null,
        siswa_id ? Number(siswa_id) : null,
        Number(tutor_id),
        mapel_id ? Number(mapel_id) : null,
        hari,
        jam_mulai,
        jam_selesai,
        ['DI_TEMPAT', 'DI_RUMAH_SISWA', 'ONLINE'].includes(lokasi) ? lokasi : 'DI_TEMPAT',
        nama_lokasi || null,
      ]
    );
    return res.status(201).json({ id: ins.insertId, message: 'Jadwal rutin mingguan berhasil disimpan.' });
  } catch (err) {
    console.error('[JADWAL_RUTIN] create:', err);
    return res.status(500).json({ message: 'Gagal menyimpan jadwal rutin.' });
  }
}

export async function generateSesiFromJadwalRutin(req, res) {
  const startDate = String(req.body?.start_date || new Date().toISOString().slice(0, 10));
  const weeks = Math.min(8, Math.max(1, Number(req.body?.weeks || 4)));
  const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);

  const dayMap = { Minggu: 0, Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6 };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [templates] = await conn.query(
      'SELECT * FROM jadwal_rutin WHERE cabang_id = ? AND status_aktif = 1',
      [cabangId]
    );

    const start = new Date(`${startDate}T00:00:00`);
    let created = 0;

    for (let offset = 0; offset < weeks * 7; offset++) {
      const d = new Date(start);
      d.setDate(start.getDate() + offset);
      const dow = d.getDay();
      const dateStr = d.toISOString().slice(0, 10);

      for (const tpl of templates) {
        if (dayMap[tpl.hari] !== dow) continue;
        const waktuMulai = `${dateStr} ${tpl.jam_mulai}`;
        const waktuSelesai = `${dateStr} ${tpl.jam_selesai}`;

        const [[dup]] = await conn.query(
          'SELECT id FROM sesi_kelas WHERE jadwal_rutin_id = ? AND waktu_mulai = ? LIMIT 1',
          [tpl.id, waktuMulai]
        );
        if (dup) continue;

        let targetSiswaId = tpl.siswa_id;
        if (tpl.tipe_kelas === 'REGULER' && tpl.rombel_id && !targetSiswaId) {
          const [[firstMember]] = await conn.query(
            'SELECT siswa_id FROM rombel_anggota WHERE rombel_id = ? LIMIT 1',
            [tpl.rombel_id]
          );
          targetSiswaId = firstMember?.siswa_id || null;
        }
        if (!targetSiswaId) continue;

        await conn.query(
          `INSERT INTO sesi_kelas (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, status, tipe_kelas, rombel_id, jadwal_rutin_id, lokasi)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'terjadwal', ?, ?, ?, ?)`,
          [
            cabangId,
            targetSiswaId,
            tpl.mapel_id || 1,
            tpl.tutor_id,
            tpl.tutor_id,
            tpl.nama_lokasi || (tpl.lokasi === 'DI_RUMAH_SISWA' ? 'Rumah Siswa' : 'Cabang EduA'),
            waktuMulai,
            waktuSelesai,
            tpl.tipe_kelas,
            tpl.rombel_id || null,
            tpl.id,
            tpl.lokasi || 'DI_TEMPAT',
          ]
        );
        created++;
      }
    }

    await conn.commit();
    return res.json({ created, message: `${created} sesi kelas berhasil di-generate untuk ${weeks} minggu ke depan.` });
  } catch (err) {
    await conn.rollback();
    console.error('[JADWAL_RUTIN] generate:', err);
    return res.status(500).json({ message: 'Gagal generate sesi dari jadwal rutin.' });
  } finally {
    conn.release();
  }
}

export async function rescheduleSesiInstance(req, res) {
  const id = Number(req.params.id);
  const { waktu_mulai, waktu_selesai, lokasi, tutor_aktual_id, catatan_reschedule } = req.body || {};
  try {
    await pool.query(
      `UPDATE sesi_kelas
       SET waktu_mulai = COALESCE(NULLIF(?, ''), waktu_mulai),
           waktu_selesai = COALESCE(NULLIF(?, ''), waktu_selesai),
           lokasi = COALESCE(NULLIF(?, ''), lokasi),
           tutor_aktual_id = COALESCE(?, tutor_aktual_id),
           is_rescheduled = 1,
           catatan_reschedule = COALESCE(NULLIF(?, ''), catatan_reschedule)
       WHERE id = ?`,
      [
        waktu_mulai || '',
        waktu_selesai || '',
        lokasi || '',
        tutor_aktual_id ? Number(tutor_aktual_id) : null,
        catatan_reschedule || '',
        id,
      ]
    );
    return res.json({ message: 'Jadwal sesi tanggal tersebut berhasil di-reschedule tanpa mengubah jadwal rutin.' });
  } catch (err) {
    console.error('[SESI] reschedule:', err);
    return res.status(500).json({ message: 'Gagal reschedule sesi.' });
  }
}

export async function recordSesiKehadiran(req, res) {
  const sesiId = Number(req.params.id);
  const { lokasi, transport_fee, items } = req.body || {};
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) {
    return res.status(400).json({ message: 'Data kehadiran siswa wajib diisi.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (lokasi || transport_fee !== undefined) {
      await conn.query(
        `UPDATE sesi_kelas
         SET lokasi = COALESCE(NULLIF(?, ''), lokasi),
             transport_fee = COALESCE(?, transport_fee),
             status = 'selesai'
         WHERE id = ?`,
        [lokasi || '', transport_fee !== undefined ? Number(transport_fee) : null, sesiId]
      );
    }

    for (const it of list) {
      if (!it.siswa_id) continue;
      const st = ['HADIR', 'ALPA', 'IZIN', 'SAKIT'].includes(it.status_hadir) ? it.status_hadir : 'HADIR';
      await conn.query(
        `INSERT INTO sesi_kehadiran (sesi_id, siswa_id, status_hadir, catatan)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status_hadir = VALUES(status_hadir), catatan = VALUES(catatan)`,
        [sesiId, Number(it.siswa_id), st, it.catatan || null]
      );
    }

    await conn.commit();
    return res.json({ message: 'Kehadiran sesi berhasil disimpan.' });
  } catch (err) {
    await conn.rollback();
    console.error('[SESI] recordKehadiran:', err);
    return res.status(500).json({ message: 'Gagal menyimpan kehadiran.' });
  } finally {
    conn.release();
  }
}

// ============================================================================
// 3. MASTER RATE PAYROLL & OTOMASI PAYROLL HULU KE HILIR
// ============================================================================
export async function listMasterPayrollRates(_req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM master_rate_payroll ORDER BY tutor_cohort ASC, tipe_kelas ASC, FIELD(jenjang, "SD","SMP","SMA","UMUM")'
    );
    return res.json({ rates: rows });
  } catch (err) {
    console.error('[PAYROLL_RATE] list:', err);
    return res.status(500).json({ message: 'Gagal memuat master rate payroll.' });
  }
}

export async function updateMasterPayrollRate(req, res) {
  const id = Number(req.params.id);
  const { basis_kuota_siswa, frekuensi_mingguan, tarif_dasar, tarif_private_sesi, transport_fee_default } = req.body || {};
  try {
    await pool.query(
      `UPDATE master_rate_payroll
       SET basis_kuota_siswa = COALESCE(?, basis_kuota_siswa),
           frekuensi_mingguan = COALESCE(?, frekuensi_mingguan),
           tarif_dasar = COALESCE(?, tarif_dasar),
           tarif_private_sesi = COALESCE(?, tarif_private_sesi),
           transport_fee_default = COALESCE(?, transport_fee_default)
       WHERE id = ?`,
      [
        basis_kuota_siswa !== undefined ? Number(basis_kuota_siswa) : null,
        frekuensi_mingguan !== undefined ? Number(frekuensi_mingguan) : null,
        tarif_dasar !== undefined ? Number(tarif_dasar) : null,
        tarif_private_sesi !== undefined ? Number(tarif_private_sesi) : null,
        transport_fee_default !== undefined ? Number(transport_fee_default) : null,
        id,
      ]
    );
    return res.json({ message: 'Master rate payroll diperbarui.' });
  } catch (err) {
    console.error('[PAYROLL_RATE] update:', err);
    return res.status(500).json({ message: 'Gagal memperbarui master rate payroll.' });
  }
}

export async function getAutoPayrollRecap(req, res) {
  const bulan = String(req.query.bulan || getCurrentMonth()).slice(0, 7);
  const activeBranchId = req.activeBranchId ? Number(req.activeBranchId) : null;

  try {
    const [rates] = await pool.query('SELECT * FROM master_rate_payroll WHERE status_aktif = 1');
    const rateMap = new Map(rates.map((r) => [`${r.tutor_cohort}|${r.tipe_kelas}|${r.jenjang}`, r]));

    const [tutors] = activeBranchId
      ? await pool.query(
          'SELECT * FROM tutor WHERE cabang_id = ? AND status_aktif = 1 ORDER BY nama_lengkap ASC',
          [activeBranchId]
        )
      : await pool.query('SELECT * FROM tutor WHERE status_aktif = 1 ORDER BY nama_lengkap ASC');

    const recap = [];
    for (const t of tutors) {
      const tCohort = t.cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW';

      // A. Kelas Reguler:
      //    - Tutor LAMA (LEGACY): dibayar per anak hadir per sesi (Rp10rb SD / Rp11rb SMP / Rp12.5rb SMA)
      //    - Tutor BARU (NEW): dibayar per meeting selesai (Rp30rb SD / Rp35rb SMP / Rp40rb SMA)
      const [regPresenceRows] = await pool.query(
        `SELECT sk.id AS sesi_id, s.id AS siswa_id, s.jenjang_kelas, COALESCE(r.frekuensi_mingguan, 2) AS frek
         FROM sesi_kelas sk
         JOIN sesi_kehadiran kh ON kh.sesi_id = sk.id AND kh.status_hadir = 'HADIR'
         JOIN siswa s ON s.id = kh.siswa_id
         LEFT JOIN rombel_kelas r ON r.id = sk.rombel_id
         WHERE sk.tutor_aktual_id = ? AND sk.tipe_kelas = 'REGULER' AND sk.status = 'selesai'
           AND DATE_FORMAT(sk.waktu_mulai, '%Y-%m') = ?`,
        [t.id, bulan]
      );

      const regCount = { SD: 0, SMP: 0, SMA: 0, UMUM: 0 };
      const regSessions = { SD: new Set(), SMP: new Set(), SMA: new Set(), UMUM: new Set() };
      let frekMinggu = 2;
      for (const st of regPresenceRows) {
        const b = mapJenjangBucket(st.jenjang_kelas);
        regCount[b]++;
        regSessions[b].add(st.sesi_id);
        if (st.frek) frekMinggu = Number(st.frek);
      }

      const calcRegSub = (jenjang, countStudents, sessionSet) => {
        const r = rateMap.get(`${tCohort}|REGULER|${jenjang}`);
        if (!r) return 0;
        if (tCohort === 'LEGACY') {
          // Per anak hadir
          return Math.round(Number(r.tarif_dasar || 0) * countStudents);
        }
        // Tutor BARU: per meeting selesai
        return Math.round(Number(r.tarif_dasar || 0) * sessionSet.size);
      };

      const regSubSD = calcRegSub('SD', regCount.SD, regSessions.SD);
      const regSubSMP = calcRegSub('SMP', regCount.SMP, regSessions.SMP);
      const regSubSMA = calcRegSub('SMA', regCount.SMA + regCount.UMUM, new Set([...regSessions.SMA, ...regSessions.UMUM]));
      const totalReguler = regSubSD + regSubSMP + regSubSMA;

      // B. Sesi Private selesai & Transport Fee
      const [privSessions] = await pool.query(
        `SELECT sk.id, sk.lokasi, sk.transport_fee, sk.tutor_utama_id, sk.tutor_aktual_id,
                s.cohort_type AS siswa_cohort, s.jenjang_kelas
         FROM sesi_kelas sk
         JOIN siswa s ON s.id = sk.siswa_id
         WHERE sk.tutor_aktual_id = ? AND sk.tipe_kelas = 'PRIVATE' AND sk.status = 'selesai'
           AND DATE_FORMAT(sk.waktu_mulai, '%Y-%m') = ?`,
        [t.id, bulan]
      );

      let privateLamaCount = 0;
      let privateBaruCount = 0;
      let privateLamaSub = 0;
      let privateBaruSub = 0;
      let homeVisits = 0;
      let totalTransport = 0;
      let substituteBonus = 0;

      for (const ps of privSessions) {
        const b = mapJenjangBucket(ps.jenjang_kelas);
        const rate = rateMap.get(`${tCohort}|PRIVATE|${b}`) || rateMap.get(`${tCohort}|PRIVATE|SD`);
        const unitFee = Number(rate?.tarif_private_sesi || t.tarif_per_sesi || 0);
        if (ps.siswa_cohort === 'LEGACY') {
          privateLamaCount++;
          privateLamaSub += unitFee;
        } else {
          privateBaruCount++;
          privateBaruSub += unitFee;
        }
        if (ps.lokasi === 'DI_RUMAH_SISWA') {
          homeVisits++;
          totalTransport += Number(ps.transport_fee || rate?.transport_fee_default || 0);
        }
        if (ps.tutor_utama_id && ps.tutor_aktual_id !== ps.tutor_utama_id) {
          substituteBonus += 15000;
        }
      }

      const takeHomePay = totalReguler + privateLamaSub + privateBaruSub + totalTransport + substituteBonus;

      recap.push({
        tutor_id: t.id,
        nip: t.nip,
        nama_lengkap: t.nama_lengkap,
        tutor_cohort: tCohort,
        frekuensi_mingguan: frekMinggu,
        reguler: {
          sd: regCount.SD,
          smp: regCount.SMP,
          sma: regCount.SMA + regCount.UMUM,
          subtotal_sd: regSubSD,
          subtotal_smp: regSubSMP,
          subtotal_sma: regSubSMA,
          total: totalReguler,
        },
        private: {
          lama_sesi: privateLamaCount,
          baru_sesi: privateBaruCount,
          subtotal_lama: privateLamaSub,
          subtotal_baru: privateBaruSub,
          total: privateLamaSub + privateBaruSub,
        },
        transport: {
          kunjungan_rumah: homeVisits,
          total: totalTransport,
        },
        penyesuaian_substitute: substituteBonus,
        take_home_pay: takeHomePay,
      });
    }

    return res.json({ bulan, recap });
  } catch (err) {
    console.error('[PAYROLL] autoRecap:', err);
    return res.status(500).json({ message: 'Gagal menghitung rekap payroll otomatis.' });
  }
}

// ============================================================================
// 4. COMMUNICATION CENTER (WA TEMPLATES & QUEUE BLAST)
// ============================================================================
export async function listWaTemplates(_req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM wa_templates ORDER BY id ASC');
    return res.json({ templates: rows });
  } catch (err) {
    console.error('[WA] listTemplates:', err);
    return res.status(500).json({ message: 'Gagal memuat template WA.' });
  }
}

export async function saveWaTemplate(req, res) {
  const id = req.params.id ? Number(req.params.id) : null;
  const { kode, nama_template, kategori, isi_pesan } = req.body || {};
  if (!nama_template || !isi_pesan) {
    return res.status(400).json({ message: 'Nama template dan isi pesan wajib diisi.' });
  }
  try {
    if (id) {
      await pool.query(
        'UPDATE wa_templates SET nama_template = ?, kategori = ?, isi_pesan = ? WHERE id = ?',
        [nama_template, kategori || 'UMUM', isi_pesan, id]
      );
    } else {
      await pool.query(
        'INSERT INTO wa_templates (kode, nama_template, kategori, isi_pesan) VALUES (?, ?, ?, ?)',
        [kode || `CUSTOM_${Date.now()}`, nama_template, kategori || 'UMUM', isi_pesan]
      );
    }
    return res.json({ message: 'Template WA berhasil disimpan.' });
  } catch (err) {
    console.error('[WA] saveTemplate:', err);
    return res.status(500).json({ message: 'Gagal menyimpan template WA.' });
  }
}

function pickWaPhone(teleponWali, teleponSiswa) {
  const wali = String(teleponWali || '').trim();
  if (wali.replace(/\D/g, '').length >= 8) return wali;
  const siswa = String(teleponSiswa || '').trim();
  if (siswa.replace(/\D/g, '').length >= 8) return siswa;
  return '';
}

function resolveNamaOrtu(s) {
  if (s.nama_ortu && String(s.nama_ortu).trim()) return String(s.nama_ortu).trim();
  const wali = String(s.telepon_wali || '').trim();
  if (wali && wali.replace(/\D/g, '').length < 8) return wali;
  return `Orang Tua ${s.nama_lengkap}`;
}

export async function getWaQueue(req, res) {
  const tab = String(req.query.tab || 'AWAL_BULAN').toUpperCase();
  const cabangId = Number(req.activeBranchId || req.user?.cabangId || 1);
  const bulan = getCurrentMonth();

  try {
    const [students] = await pool.query(
      `SELECT s.*,
              (SELECT tg.total_tagihan - tg.total_dibayar FROM tagihan tg WHERE tg.siswa_id = s.id AND tg.status != 'lunas' ORDER BY tg.id DESC LIMIT 1) AS sisa_tagihan,
              (SELECT tg.jumlah_hadir FROM tagihan tg WHERE tg.siswa_id = s.id AND tg.periode_bulan = ? LIMIT 1) AS total_sesi,
              (SELECT tg.extra_session FROM tagihan tg WHERE tg.siswa_id = s.id AND tg.periode_bulan = ? LIMIT 1) AS extra_sesi,
              (SELECT DATE_FORMAT(sk.waktu_mulai, '%d %b %Y %H.%i') FROM sesi_kelas sk WHERE sk.siswa_id = s.id AND sk.waktu_mulai >= CURDATE() AND sk.status = 'terjadwal' ORDER BY sk.waktu_mulai ASC LIMIT 1) AS jadwal_berikutnya,
              (SELECT DATE_FORMAT(sk.waktu_mulai, '%H.%i') FROM sesi_kelas sk WHERE sk.siswa_id = s.id AND sk.waktu_mulai >= CURDATE() AND sk.status = 'terjadwal' ORDER BY sk.waktu_mulai ASC LIMIT 1) AS jam_kelas,
              (SELECT kh.status_hadir FROM sesi_kehadiran kh JOIN sesi_kelas sk ON sk.id = kh.sesi_id WHERE kh.siswa_id = s.id AND DATE(sk.waktu_mulai) = CURDATE() ORDER BY kh.id DESC LIMIT 1) AS status_absen_hari_ini
       FROM siswa s
       WHERE s.cabang_id = ? AND s.status = 'aktif'
       ORDER BY s.nama_lengkap ASC`,
      [bulan, bulan, cabangId]
    );

    const filtered = students.filter((s) => {
      if (tab === 'AWAL_BULAN') return s.billing_reminder_type === 'AWAL_BULAN';
      if (tab === 'AKHIR_BULAN') return s.billing_reminder_type === 'AKHIR_BULAN';
      if (tab === 'EXTRA_SESI') return Number(s.extra_sesi || 0) > 0;
      if (tab === 'ALPA') return s.status_absen_hari_ini === 'ALPA';
      if (tab === 'JADWAL') return Boolean(s.jadwal_berikutnya);
      return true;
    });

    const queue = filtered.map((s) => ({
      siswa_id: s.id,
      nama_siswa: s.nama_lengkap,
      nama_ortu: resolveNamaOrtu(s),
      jenjang: s.jenjang_kelas || '-',
      no_wa: pickWaPhone(s.telepon_wali, s.telepon),
      cohort_type: s.cohort_type,
      billing_reminder_type: s.billing_reminder_type,
      report_frequency: s.report_frequency,
      nominal_tagihan: Number(s.sisa_tagihan || 0),
      total_sesi: Number(s.total_sesi || 0),
      extra_sesi: Number(s.extra_sesi || 0),
      jadwal_berikutnya: s.jadwal_berikutnya || 'Belum dijadwalkan',
      jam_kelas: s.jam_kelas || '14.30',
      status_absen: s.status_absen_hari_ini || 'HADIR',
    }));

    return res.json({ tab, queue });
  } catch (err) {
    console.error('[WA] getQueue:', err);
    return res.status(500).json({ message: 'Gagal memuat antrean WA.' });
  }
}

export async function logWaBlast(req, res) {
  const { siswa_id, no_tujuan, kategori, isi_pesan } = req.body || {};
  try {
    await pool.query(
      'INSERT INTO wa_blast_logs (siswa_id, no_tujuan, kategori, isi_pesan, dikirim_oleh) VALUES (?, ?, ?, ?, ?)',
      [siswa_id || null, String(no_tujuan || ''), kategori || 'UMUM', String(isi_pesan || ''), req.user?.sub || null]
    );
    return res.json({ message: 'Log pengiriman WA tercatat.' });
  } catch {
    return res.status(500).json({ message: 'Gagal mencatat log WA.' });
  }
}
