import { pool } from './database.js';

const FIRST_NAMES = [
  'Aditya', 'Alya', 'Amanda', 'Andika', 'Anisa', 'Arif', 'Aulia', 'Bagas', 'Bima', 'Cahya',
  'Chandra', 'Citra', 'Daffa', 'Danu', 'Della', 'Dhea', 'Dimas', 'Dina', 'Eka', 'Elisa',
  'Fadhil', 'Fajar', 'Fani', 'Farhan', 'Fikri', 'Fitri', 'Galih', 'Gita', 'Hana', 'Hendra',
  'Ilham', 'Indah', 'Intan', 'Iqbal', 'Irfan', 'Jihan', 'Kamila', 'Kayla', 'Keisha', 'Kevin',
  'Khansa', 'Laila', 'Laras', 'Lutfi', 'Mahendra', 'Mawar', 'Maya', 'Melati', 'Miftah', 'Nabila',
  'Nadia', 'Naufal', 'Nayra', 'Nisa', 'Novita', 'Nurul', 'Oki', 'Pandu', 'Putra', 'Putri',
  'Qory', 'Rafi', 'Rahma', 'Raka', 'Rama', 'Rani', 'Rara', 'Rasyid', 'Ratna', 'Rayhan',
  'Reza', 'Rian', 'Rifqi', 'Rika', 'Rina', 'Rizki', 'Rizky', 'Sabila', 'Salma', 'Salsabila',
  'Sandi', 'Sarah', 'Sari', 'Satria', 'Selvi', 'Shafa', 'Siti', 'Syifa', 'Taufik', 'Tiara',
  'Tio', 'Tari', 'Umar', 'Vina', 'Wahyu', 'Wulan', 'Yogi', 'Yuda', 'Zahra', 'Zaki',
  'Zalfa', 'Zidan', 'Zulfa',
];

const LAST_NAMES = [
  'Pratama', 'Saputra', 'Kusuma', 'Wijaya', 'Permana', 'Hidayat', 'Nugroho', 'Ramadhani',
  'Santoso', 'Mahendra', 'Lestari', 'Puspita', 'Fauzan', 'Hakim', 'Siregar', 'Nasution',
  'Putri', 'Wibowo', 'Setiawan', 'Kurniawan', 'Utami', 'Rahmawati', 'Suryani', 'Hartono',
];

const SCHOOLS_PUSAT = ['SDN Merdeka 1', 'SDN Pajajaran 2', 'SMPN 2 Bandung', 'SMPN 5 Bandung', 'SMAN 3 Bandung', 'SMAN 5 Bandung', 'SMAN 8 Bandung'];
const SCHOOLS_CABANG1 = ['SDN Buah Batu 1', 'SDN Antapani 3', 'SMPN 13 Bandung', 'SMPN 28 Bandung', 'SMAN 20 Bandung', 'SMAN 22 Bandung', 'SMKN 4 Bandung'];

const JENJANG_POOL = ['SD Kelas 4', 'SD Kelas 5', 'SD Kelas 6', 'SMP Kelas 7', 'SMP Kelas 8', 'SMP Kelas 9', 'SMA Kelas 10', 'SMA Kelas 11', 'SMA Kelas 12'];

function mapJenjangBucket(raw) {
  const s = String(raw || '').toUpperCase();
  if (s.includes('SD')) return 'SD';
  if (s.includes('SMP')) return 'SMP';
  if (s.includes('SMA')) return 'SMA';
  return 'UMUM';
}

async function run() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');

    // Bersihkan data operasional (pengguna & cabang dasar tetap dipertahankan)
    for (const tbl of [
      'wa_blast_logs',
      'pengumuman',
      'hari_libur',
      'rekap_presensi_staf',
      'pengajuan_pengganti',
      'detail_jurnal',
      'jurnal_umum',
      'pendaftaran_paket',
      'paket_belajar',
      'program_belajar',
      'mata_pelajaran',
      'prospek',
      'ulasan_sesi',
      'sesi_kehadiran',
      'sesi_kelas',
      'jadwal_rutin',
      'rombel_anggota',
      'rombel_kelas',
      'pembayaran',
      'tagihan',
      'siswa',
      'tutor',
    ]) {
      await conn.query(`DELETE FROM ${tbl}`);
      await conn.query(`ALTER TABLE ${tbl} AUTO_INCREMENT = 1`);
    }

    // 1. Pastikan Cabang Pusat (1) & Cabang 1 (2) ada
    await conn.query(
      `INSERT INTO cabang (id, kode, nama, alamat, telepon, status_aktif) VALUES
       (1, 'PUSAT', 'EduA Indonesia - Pusat', 'Jl. Pendidikan Raya No. 88, Bandung', '022-4201001', 1),
       (2, 'CBG01', 'EduA Cabang 1', 'Jl. Soekarno Hatta No. 210, Bandung Timur', '022-7562002', 1)
       ON DUPLICATE KEY UPDATE nama = VALUES(nama), alamat = VALUES(alamat), status_aktif = 1`
    );

    // 2. Mata Pelajaran & Program Belajar (Khusus English Course)
    await conn.query(
      `INSERT INTO mata_pelajaran (kode, nama, status_aktif) VALUES
       ('ENG-KIDS', 'English for Kids (SD)', 1),
       ('ENG-TEENS', 'English for Teens (SMP)', 1),
       ('ENG-CONV', 'English Conversation & Grammar', 1),
       ('ENG-TOEFL', 'TOEFL & Academic English (SMA/Umum)', 1),
       ('ENG-BIZ', 'Business English', 1)`
    );
    const [mapelRows] = await conn.query('SELECT id, kode, nama FROM mata_pelajaran ORDER BY id ASC');

    await conn.query(
      `INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES
       (1, 'English Course Reguler (Pusat)', 100000, 'Kelas grup English Course 8x/bulan di Cabang Pusat', 1),
       (1, 'English Course Private (Pusat)', 115000, 'Kelas privat 1-on-1 English Course di Cabang Pusat / rumah siswa', 1),
       (2, 'English Course Reguler (Cabang 1)', 95000, 'Kelas grup English Course 8x/bulan di Cabang 1', 1),
       (2, 'English Course Private (Cabang 1)', 110000, 'Kelas privat 1-on-1 English Course di Cabang 1 / rumah siswa', 1)`
    );
    const [progRows] = await conn.query('SELECT id, cabang_id, nama FROM program_belajar ORDER BY id ASC');

    await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif) VALUES
       (?, ?, 'English Reguler 8 Sesi', 'kuota', 8, 30, 550000, 'nominal', 95000, 1),
       (?, ?, 'English Private 8 Sesi', 'kuota', 8, 30, 1200000, 'nominal', 115000, 1),
       (?, ?, 'TOEFL / Conversation 8 Sesi', 'kuota', 8, 30, 750000, 'nominal', 110000, 1)`,
      [progRows[0].id, mapelRows[0].id, progRows[1].id, mapelRows[2].id, progRows[2].id, mapelRows[3].id]
    );
    const [paketRows] = await conn.query('SELECT id FROM paket_belajar ORDER BY id ASC');

    // 3. Isi Nominal Realistis pada Master Tarif Siswa
    const tarifUpdates = [
      ['LEGACY', 'REGULER', 'SD', 350000, 45000],
      ['LEGACY', 'REGULER', 'SMP', 420000, 55000],
      ['LEGACY', 'REGULER', 'SMA', 500000, 65000],
      ['LEGACY', 'PRIVATE', 'SD', 800000, 100000],
      ['LEGACY', 'PRIVATE', 'SMP', 950000, 120000],
      ['LEGACY', 'PRIVATE', 'SMA', 1150000, 145000],
      ['NEW', 'REGULER', 'SD', 450000, 60000],
      ['NEW', 'REGULER', 'SMP', 550000, 70000],
      ['NEW', 'REGULER', 'SMA', 650000, 85000],
      ['NEW', 'REGULER', 'UMUM', 750000, 95000],
      ['NEW', 'PRIVATE', 'SD', 1000000, 125000],
      ['NEW', 'PRIVATE', 'SMP', 1200000, 150000],
      ['NEW', 'PRIVATE', 'SMA', 1450000, 180000],
      ['NEW', 'PRIVATE', 'UMUM', 1600000, 200000],
    ];
    for (const [cohort, tipe, jenjang, paket, extra] of tarifUpdates) {
      await conn.query(
        'UPDATE master_tarif_siswa SET tarif_paket = ?, tarif_extra_sesi = ? WHERE cohort_type = ? AND tipe_kelas = ? AND jenjang = ?',
        [paket, extra, cohort, tipe, jenjang]
      );
    }

    // 4. Isi Nominal Realistis pada Master Rate Payroll Tutor
    const payrollRateUpdates = [
      ['LEGACY', 'REGULER', 'SD', 1500000, 0, 0],
      ['LEGACY', 'REGULER', 'SMP', 1800000, 0, 0],
      ['LEGACY', 'REGULER', 'SMA', 2200000, 0, 0],
      ['LEGACY', 'PRIVATE', 'SD', 0, 70000, 15000],
      ['LEGACY', 'PRIVATE', 'SMP', 0, 85000, 15000],
      ['LEGACY', 'PRIVATE', 'SMA', 0, 100000, 15000],
      ['NEW', 'REGULER', 'SD', 1800000, 0, 0],
      ['NEW', 'REGULER', 'SMP', 2100000, 0, 0],
      ['NEW', 'REGULER', 'SMA', 2500000, 0, 0],
      ['NEW', 'PRIVATE', 'SD', 0, 85000, 20000],
      ['NEW', 'PRIVATE', 'SMP', 0, 100000, 20000],
      ['NEW', 'PRIVATE', 'SMA', 0, 120000, 20000],
    ];
    for (const [cohort, tipe, jenjang, dasar, priv, trans] of payrollRateUpdates) {
      await conn.query(
        'UPDATE master_rate_payroll SET tarif_dasar = ?, tarif_private_sesi = ?, transport_fee_default = ? WHERE tutor_cohort = ? AND tipe_kelas = ? AND jenjang = ?',
        [dasar, priv, trans, cohort, tipe, jenjang]
      );
    }

    // 5. Seed Tutor (6 di Cabang Pusat, 5 di Cabang 1 — data berbeda antar cabang)
    const tutorDefs = [
      // Cabang Pusat (cabang_id = 1)
      [1, 'TTR-PST-01', 'Raka Pratama, S.Pd.', '081220010001', 'raka.pusat@edua.id', 'tetap', 100000, 'LEGACY'],
      [1, 'TTR-PST-02', 'Nadia Kusuma, M.Pd.', '081220010002', 'nadia.pusat@edua.id', 'tetap', 110000, 'NEW'],
      [1, 'TTR-PST-03', 'Dimas Wijaya, S.Si.', '081220010003', 'dimas.pusat@edua.id', 'kontrak', 95000, 'LEGACY'],
      [1, 'TTR-PST-04', 'Aulia Putri, S.S.', '081220010004', 'aulia.pusat@edua.id', 'tidak_tetap', 85000, 'NEW'],
      [1, 'TTR-PST-05', 'Bagus Santoso, S.T.', '081220010005', 'bagus.pusat@edua.id', 'tetap', 115000, 'NEW'],
      [1, 'TTR-PST-06', 'Citra Lestari, M.Si.', '081220010006', 'citra.pusat@edua.id', 'kontrak', 105000, 'LEGACY'],
      // Cabang 1 (cabang_id = 2)
      [2, 'TTR-CB1-01', 'Fajar Nugroho, S.Mat.', '081320020001', 'fajar.cbg1@edua.id', 'tetap', 95000, 'LEGACY'],
      [2, 'TTR-CB1-02', 'Siti Rahmawati, S.Pd.', '081320020002', 'siti.cbg1@edua.id', 'tetap', 105000, 'NEW'],
      [2, 'TTR-CB1-03', 'Hendra Permana, S.Pd.', '081320020003', 'hendra.cbg1@edua.id', 'kontrak', 90000, 'LEGACY'],
      [2, 'TTR-CB1-04', 'Melati Puspita, S.Si.', '081320020004', 'melati.cbg1@edua.id', 'tidak_tetap', 85000, 'NEW'],
      [2, 'TTR-CB1-05', 'Reza Fauzan, M.Pd.', '081320020005', 'reza.cbg1@edua.id', 'tetap', 110000, 'NEW'],
    ];
    for (const [cid, nip, nama, tel, em, statusPeg, tarif, cohort] of tutorDefs) {
      await conn.query(
        `INSERT INTO tutor (cabang_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, cohort_type, is_legacy, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [cid, nip, nama, tel, em, statusPeg, tarif, cohort, cohort === 'LEGACY' ? 1 : 0]
      );
    }
    const [pusatTutors] = await conn.query('SELECT * FROM tutor WHERE cabang_id = 1 ORDER BY id ASC');
    const [cbg1Tutors] = await conn.query('SELECT * FROM tutor WHERE cabang_id = 2 ORDER BY id ASC');

    // 6. Seed 103 Siswa (63 di Cabang Pusat, 40 di Cabang 1)
    const studentsList = [];
    for (let i = 0; i < 103; i++) {
      const isPusat = i < 63;
      const cabangId = isPusat ? 1 : 2;
      const first = FIRST_NAMES[i % FIRST_NAMES.length];
      const last = LAST_NAMES[(i * 3 + (isPusat ? 0 : 7)) % LAST_NAMES.length];
      const nama = `${first} ${last}`;
      const nis = isPusat
        ? `PST-26-${String(i + 1).padStart(3, '0')}`
        : `CB1-26-${String(i - 62).padStart(3, '0')}`;
      const telSiswa = `0857${isPusat ? '11' : '22'}${String(100000 + i * 73).slice(0, 6)}`;
      const telWali = `0812${isPusat ? '33' : '44'}${String(200000 + i * 97).slice(0, 6)}`;
      const email = `${first.toLowerCase()}.${last.toLowerCase()}.${i + 1}@siswa.edua.id`;
      const sekolah = isPusat
        ? SCHOOLS_PUSAT[i % SCHOOLS_PUSAT.length]
        : SCHOOLS_CABANG1[i % SCHOOLS_CABANG1.length];
      const jenjang = JENJANG_POOL[i % JENJANG_POOL.length];
      const cohort = i % 5 < 2 ? 'LEGACY' : 'NEW'; // ~40% lama, ~60% baru
      const tipeKelas = i % 4 === 0 ? 'PRIVATE' : 'REGULER'; // ~25% private, ~75% reguler
      const reminder = i % 3 === 0 ? 'AKHIR_BULAN' : i % 7 === 0 ? 'MANUAL' : 'AWAL_BULAN';
      const reportFreq = i % 4 === 1 ? 'PER_SEMESTER' : 'MINGGUAN';
      const kodeWali = String(100000 + ((i * 7919) % 899999));

      const [ins] = await conn.query(
        `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, kode_akses_wali, status, cohort_type, is_legacy, billing_reminder_type, report_frequency, tipe_kelas_utama, kuota_sesi_bulanan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'aktif', ?, ?, ?, ?, ?, 8)`,
        [
          cabangId,
          nis,
          nama,
          telSiswa,
          telWali,
          email,
          sekolah,
          jenjang,
          kodeWali,
          cohort,
          cohort === 'LEGACY' ? 1 : 0,
          reminder,
          reportFreq,
          tipeKelas,
        ]
      );
      studentsList.push({
        id: ins.insertId,
        cabangId,
        nama,
        jenjang,
        bucket: mapJenjangBucket(jenjang),
        cohort,
        tipeKelas,
        reminder,
      });
    }

    // 7. Buat Rombel & Jadwal Rutin per Cabang
    const rombelConfig = [
      { cid: 1, nama: 'Reguler SD Pusat A', jenjang: 'SD', tutorId: pusatTutors[0].id, hari1: 'Senin', hari2: 'Kamis', jam: '15:30:00', end: '17:00:00', ruang: 'Ruang Anggrek (Pusat)' },
      { cid: 1, nama: 'Reguler SMP Pusat A', jenjang: 'SMP', tutorId: pusatTutors[1].id, hari1: 'Selasa', hari2: 'Jumat', jam: '16:00:00', end: '17:30:00', ruang: 'Ruang Melati (Pusat)' },
      { cid: 1, nama: 'Reguler SMA UTBK Pusat', jenjang: 'SMA', tutorId: pusatTutors[2].id, hari1: 'Rabu', hari2: 'Sabtu', jam: '16:30:00', end: '18:00:00', ruang: 'Ruang Garuda (Pusat)' },
      { cid: 2, nama: 'Reguler SD Cabang 1', jenjang: 'SD', tutorId: cbg1Tutors[0].id, hari1: 'Senin', hari2: 'Rabu', jam: '15:00:00', end: '16:30:00', ruang: 'Ruang 1 (Cabang 1)' },
      { cid: 2, nama: 'Reguler SMP Cabang 1', jenjang: 'SMP', tutorId: cbg1Tutors[1].id, hari1: 'Selasa', hari2: 'Kamis', jam: '16:00:00', end: '17:30:00', ruang: 'Ruang 2 (Cabang 1)' },
      { cid: 2, nama: 'Reguler SMA Cabang 1', jenjang: 'SMA', tutorId: cbg1Tutors[2].id, hari1: 'Jumat', hari2: 'Sabtu', jam: '16:00:00', end: '17:30:00', ruang: 'Ruang 3 (Cabang 1)' },
    ];

    const rombelByKey = new Map();
    for (const rc of rombelConfig) {
      const [rIns] = await conn.query(
        `INSERT INTO rombel_kelas (cabang_id, nama_rombel, jenjang, mapel_id, tutor_id, frekuensi_mingguan, ruangan_atau_link)
         VALUES (?, ?, ?, ?, ?, 2, ?)`,
        [rc.cid, rc.nama, rc.jenjang, mapelRows[0].id, rc.tutorId, rc.ruang]
      );
      rombelByKey.set(`${rc.cid}|${rc.jenjang}`, { ...rc, id: rIns.insertId, members: [] });

      // Buat 2 jadwal rutin mingguan untuk rombel ini
      await conn.query(
        `INSERT INTO jadwal_rutin (cabang_id, tipe_kelas, rombel_id, tutor_id, mapel_id, hari, jam_mulai, jam_selesai, lokasi, nama_lokasi)
         VALUES (?, 'REGULER', ?, ?, ?, ?, ?, ?, 'DI_TEMPAT', ?),
                (?, 'REGULER', ?, ?, ?, ?, ?, ?, 'DI_TEMPAT', ?)`,
        [
          rc.cid, rIns.insertId, rc.tutorId, mapelRows[0].id, rc.hari1, rc.jam, rc.end, rc.ruang,
          rc.cid, rIns.insertId, rc.tutorId, mapelRows[1 % mapelRows.length].id, rc.hari2, rc.jam, rc.end, rc.ruang,
        ]
      );
    }

    for (const st of studentsList) {
      if (st.tipeKelas === 'REGULER') {
        const key = `${st.cabangId}|${st.bucket}`;
        const r = rombelByKey.get(key);
        if (r) {
          await conn.query('INSERT IGNORE INTO rombel_anggota (rombel_id, siswa_id) VALUES (?, ?)', [r.id, st.id]);
          r.members.push(st);
        }
      }
    }

    // 8. Generate Sesi Kelas & Kehadiran Sepanjang Desember 2026 (2026-12-01 s/d 2026-12-30)
    //    Termasuk sesi tanggal 2026-12-22 (hari ini) agar queue Alpa/Jadwal langsung terlihat
    const datesDec = [];
    for (let d = 1; d <= 30; d++) {
      if (d % 7 === 0) continue; // skip Minggu
      datesDec.push(`2026-12-${String(d).padStart(2, '0')}`);
    }

    const hadirCountByStudent = new Map();
    for (const st of studentsList) hadirCountByStudent.set(st.id, 0);

    // A. Sesi Reguler per Rombel (9 kali pertemuan di Desember: 8 rutin + 1 ekstra)
    for (const [, r] of rombelByKey.entries()) {
      if (r.members.length === 0) continue;
      const sessionDates = ['2026-12-02', '2026-12-05', '2026-12-09', '2026-12-12', '2026-12-16', '2026-12-19', '2026-12-21', '2026-12-22', '2026-12-24', '2026-12-26'];
      for (let idx = 0; idx < sessionDates.length; idx++) {
        const dt = sessionDates[idx];
        const isPastOrToday = dt <= '2026-12-22';
        const statusSesi = isPastOrToday ? 'selesai' : 'terjadwal';
        const mapelObj = mapelRows[idx % mapelRows.length];
        const [sIns] = await conn.query(
          `INSERT INTO sesi_kelas (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, status, tipe_kelas, rombel_id, lokasi)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'REGULER', ?, 'DI_TEMPAT')`,
          [
            r.cid,
            r.members[0].id,
            mapelObj.id,
            r.tutorId,
            r.tutorId,
            r.ruang,
            `${dt} ${r.jam}`,
            `${dt} ${r.end}`,
            statusSesi,
            r.id,
          ]
        );

        if (isPastOrToday) {
          for (let mIdx = 0; mIdx < r.members.length; mIdx++) {
            const mem = r.members[mIdx];
            // Buat variasi: beberapa siswa hadir 9x (over-session!), sebagian 7-8x, beberapa ALPA di tgl 22
            let stHadir = 'HADIR';
            if (dt === '2026-12-22' && mIdx % 7 === 0) {
              stHadir = 'ALPA';
            } else if (idx === 7 && mIdx % 2 === 1) {
              // Siswa ganjil tidak hadir di sesi ekstra sehingga tetap 8x; siswa genap menjadi 9x!
              stHadir = 'IZIN';
            }
            await conn.query(
              'INSERT IGNORE INTO sesi_kehadiran (sesi_id, siswa_id, status_hadir) VALUES (?, ?, ?)',
              [sIns.insertId, mem.id, stHadir]
            );
            if (stHadir === 'HADIR') {
              hadirCountByStudent.set(mem.id, (hadirCountByStudent.get(mem.id) || 0) + 1);
            }
          }
        }
      }
    }

    // B. Sesi Private (25+ siswa private di kedua cabang, termasuk DI_RUMAH_SISWA + transport fee & substitute)
    const privateStudents = studentsList.filter((s) => s.tipeKelas === 'PRIVATE');
    const privDates = ['2026-12-03', '2026-12-06', '2026-12-10', '2026-12-13', '2026-12-15', '2026-12-18', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-27'];
    for (let pIdx = 0; pIdx < privateStudents.length; pIdx++) {
      const st = privateStudents[pIdx];
      const branchTutors = st.cabangId === 1 ? pusatTutors : cbg1Tutors;
      const tutorUtama = branchTutors[(pIdx + 2) % branchTutors.length];
      const tutorSub = branchTutors[(pIdx + 3) % branchTutors.length];
      const isHome = pIdx % 2 === 0;
      const lokasi = isHome ? 'DI_RUMAH_SISWA' : 'DI_TEMPAT';
      const transport = isHome ? (tutorUtama.cohort_type === 'LEGACY' ? 15000 : 20000) : 0;

      // Buat jadwal rutin private
      await conn.query(
        `INSERT INTO jadwal_rutin (cabang_id, tipe_kelas, siswa_id, tutor_id, mapel_id, hari, jam_mulai, jam_selesai, lokasi, nama_lokasi)
         VALUES (?, 'PRIVATE', ?, ?, ?, 'Rabu', '18:30:00', '20:00:00', ?, ?)`,
        [st.cabangId, st.id, tutorUtama.id, mapelRows[1 % mapelRows.length].id, lokasi, isHome ? 'Rumah Siswa' : 'Ruang Private EduA']
      );

      for (let dIdx = 0; dIdx < privDates.length; dIdx++) {
        const dt = privDates[dIdx];
        const isPastOrToday = dt <= '2026-12-22';
        const statusSesi = isPastOrToday ? 'selesai' : 'terjadwal';
        const tutorAktual = dIdx === 4 && pIdx % 3 === 0 ? tutorSub : tutorUtama; // simulasi substitute tutor

        const [sIns] = await conn.query(
          `INSERT INTO sesi_kelas (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, nominal_honor, status, tipe_kelas, lokasi, transport_fee)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PRIVATE', ?, ?)`,
          [
            st.cabangId,
            st.id,
            mapelRows[dIdx % mapelRows.length].id,
            tutorUtama.id,
            tutorAktual.id,
            isHome ? `Rumah ${st.nama}` : `Ruang Private ${st.cabangId === 1 ? 'Pusat' : 'Cabang 1'}`,
            `${dt} 18:30:00`,
            `${dt} 20:00:00`,
            tutorAktual.tarif_per_sesi,
            statusSesi,
            lokasi,
            transport,
          ]
        );

        if (isPastOrToday) {
          // Sebagian private hadir 9x (over-session), sebagian 8x
          const stHadir = dIdx === 8 && pIdx % 2 === 1 ? 'IZIN' : 'HADIR';
          await conn.query(
            'INSERT IGNORE INTO sesi_kehadiran (sesi_id, siswa_id, status_hadir) VALUES (?, ?, ?)',
            [sIns.insertId, st.id, stHadir]
          );
          if (stHadir === 'HADIR') {
            hadirCountByStudent.set(st.id, (hadirCountByStudent.get(st.id) || 0) + 1);
          }
        }
      }
    }

    // 9. Generate Tagihan Desember 2026 untuk semua 103 siswa (termasuk Over-Session Charge)
    const [tarifRows] = await conn.query('SELECT * FROM master_tarif_siswa');
    const tarifMap = new Map(tarifRows.map((t) => [`${t.cohort_type}|${t.tipe_kelas}|${t.jenjang}`, t]));

    for (let i = 0; i < studentsList.length; i++) {
      const st = studentsList[i];
      const tRow = tarifMap.get(`${st.cohort}|${st.tipeKelas}|${st.bucket}`) || tarifMap.get(`${st.cohort}|${st.tipeKelas}|SD`);
      const hadir = hadirCountByStudent.get(st.id) || 0;
      const kuota = 8;
      const extra = Math.max(0, hadir - kuota);
      const base = Number(tRow?.tarif_paket || 450000);
      const extraCharge = extra * Number(tRow?.tarif_extra_sesi || 60000);
      const totalTagihan = base + extraCharge;
      const statusBayar = i % 3 === 0 ? 'lunas' : i % 5 === 0 ? 'sebagian' : 'belum_bayar';
      const totalDibayar = statusBayar === 'lunas' ? totalTagihan : statusBayar === 'sebagian' ? Math.round(totalTagihan / 2) : 0;
      const nomor = `INV-202612-${String(st.id).padStart(4, '0')}`;

      const [tIns] = await conn.query(
        `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, total_tagihan, total_dibayar, jatuh_tempo, status, periode_bulan, jumlah_hadir, kuota_paket, extra_session, extra_charge, catatan_tagihan)
         VALUES (?, ?, ?, ?, ?, '2026-12-31', ?, '2026-12', ?, ?, ?, ?, ?)`,
        [
          st.cabangId,
          nomor,
          st.id,
          totalTagihan,
          totalDibayar,
          statusBayar,
          hadir,
          kuota,
          extra,
          extraCharge,
          extra > 0 ? `Kelebihan ${extra} sesi English Course Desember 2026` : 'Paket English Course Desember 2026',
        ]
      );

      // Enrollment paket aktif
      await conn.query(
        `INSERT INTO pendaftaran_paket (cabang_id, siswa_id, paket_id, total_sesi, sisa_sesi, tanggal_kadaluarsa, status)
         VALUES (?, ?, ?, 8, ?, '2026-12-31', 'aktif')`,
        [st.cabangId, st.id, st.tipeKelas === 'PRIVATE' ? paketRows[1].id : paketRows[0].id, Math.max(0, 8 - hadir)]
      );

      // Pembayaran & Jurnal Double-Entry untuk tagihan lunas / sebagian
      if (totalDibayar > 0) {
        const metode = i % 2 === 0 ? 'transfer_bank' : 'qris';
        const tglBayar = `2026-12-${String(5 + (i % 16)).padStart(2, '0')}`;
        await conn.query(
          `INSERT INTO pembayaran (tagihan_id, metode, referensi_gateway, nominal, status, dibayar_pada)
           VALUES (?, ?, ?, ?, 'terverifikasi', ?)`,
          [tIns.insertId, metode, `PAY-${nomor}`, totalDibayar, `${tglBayar} 10:15:00`]
        );

        const akunKasId = metode === 'qris' ? 8 : 7;
        const [jIns] = await conn.query(
          `INSERT INTO jurnal_umum (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit)
           VALUES (?, ?, ?, 'tagihan', ?, ?, ?, ?)`,
          [st.cabangId, `JRN-${nomor}`, tglBayar, tIns.insertId, `Pembayaran English Course ${st.nama} (${nomor})`, totalDibayar, totalDibayar]
        );
        await conn.query(
          `INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES
           (?, ?, ?, 0, 'Penerimaan pembayaran siswa'),
           (?, 12, 0, ?, 'Pendapatan Jasa English Course')`,
          [jIns.insertId, akunKasId, totalDibayar, jIns.insertId, totalDibayar]
        );
      }
    }

    // 9b. Jurnal Beban Gaji & Operasional Desember (agar Laba Rugi & Neraca terisi)
    const expenseEntries = [
      [1, 'JRN-EXP-PST-01', '2026-12-10', 14, 4200000, 'Pembayaran Gaji Staf & Tutor Tetap Cabang Pusat'],
      [1, 'JRN-EXP-PST-02', '2026-12-15', 16, 1250000, 'Biaya Listrik, Internet & Utilitas Cabang Pusat'],
      [2, 'JRN-EXP-CB1-01', '2026-12-10', 14, 3100000, 'Pembayaran Gaji Staf & Tutor Tetap Cabang 1'],
      [2, 'JRN-EXP-CB1-02', '2026-12-15', 16, 850000, 'Biaya Listrik, Internet & Utilitas Cabang 1'],
    ];
    for (const [cid, ref, tgl, akunBeban, nom, ket] of expenseEntries) {
      const [je] = await conn.query(
        `INSERT INTO jurnal_umum (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, keterangan, total_debet, total_kredit)
         VALUES (?, ?, ?, 'operasional', ?, ?, ?)`,
        [cid, ref, tgl, ket, nom, nom]
      );
      await conn.query(
        `INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES
         (?, ?, ?, 0, ?),
         (?, 7, 0, ?, 'Pengeluaran Bank BCA')`,
        [je.insertId, akunBeban, nom, ket, je.insertId, nom]
      );
    }

    // 9c. Prospek CRM Leads (Cabang Pusat & Cabang 1)
    const prospekRows = [
      [1, 'Kayla Putri', '081288010001', 'English for Teens (SMP)', 'baru', '2026-12-23'],
      [1, 'Farhan Pratama', '081288010002', 'TOEFL Preparation', 'dihubungi', '2026-12-23'],
      [1, 'Nabila Azzahra', '081288010003', 'English for Kids (SD)', 'jadwalkan_trial', '2026-12-24'],
      [1, 'Daffa Mahendra', '081288010004', 'English Private Conversation', 'siap_daftar', '2026-12-24'],
      [2, 'Salsabila Wijaya', '081388020001', 'English for Kids (SD)', 'baru', '2026-12-23'],
      [2, 'Iqbal Santoso', '081388020002', 'English for Teens (SMP)', 'dihubungi', '2026-12-24'],
      [2, 'Tiara Kusuma', '081388020003', 'Business English', 'jadwalkan_trial', '2026-12-26'],
    ];
    for (const [cid, nama, tel, minat, tahap, tglF] of prospekRows) {
      await conn.query(
        `INSERT INTO prospek (cabang_id, nama_lengkap, telepon, minat_mapel, tahap, jadwal_followup, catatan)
         VALUES (?, ?, ?, ?, ?, ?, 'Prospek English Course Desember 2026')`,
        [cid, nama, tel, minat, tahap, tglF]
      );
    }

    // 9d. Rekap Presensi Staf & Tutor Desember 2026
    for (const t of [...pusatTutors, ...cbg1Tutors]) {
      for (const dt of ['2026-12-20', '2026-12-21', '2026-12-22']) {
        await conn.query(
          `INSERT INTO rekap_presensi_staf (cabang_id, nama_pegawai, jabatan, tanggal, status, jam_masuk, jam_pulang, catatan)
           VALUES (?, ?, 'Tutor English Course', ?, 'hadir', '14:45:00', '20:15:00', 'Mengajar sesuai jadwal Desember')`,
          [t.cabang_id, t.nama_lengkap, dt]
        );
      }
    }

    // 9e. Substitute Tutor Request & Hari Libur / Pengumuman Desember 2026
    const [subSesiRows] = await conn.query("SELECT id, tutor_utama_id, tutor_aktual_id FROM sesi_kelas WHERE tutor_utama_id != tutor_aktual_id LIMIT 4");
    for (const sr of subSesiRows) {
      await conn.query(
        `INSERT INTO pengajuan_pengganti (sesi_id, tutor_asal_id, tutor_pengganti_id, mode_bagi_honor, persen_pengganti, alasan, status)
         VALUES (?, ?, ?, 'penuh_pengganti', 100, 'Izin keperluan keluarga mendadak', 'selesai')`,
        [sr.id, sr.tutor_utama_id, sr.tutor_aktual_id]
      );
    }

    await conn.query(
      `INSERT INTO hari_libur (cabang_id, tanggal, nama_libur, jenis, jam_acara, lokasi, deskripsi) VALUES
       (1, '2026-12-25', 'Libur Natal & English Fun Games', 'event', '10:00 - 13:00 WIB', 'Aula EduA Pusat', 'Main boardgame & speaking challenge bersama tutor'),
       (2, '2026-12-31', 'Year-End English Movie & Pizza Day', 'event', '14:00 - 17:00 WIB', 'EduA Cabang 1', 'Nonton film berbahasa Inggris & diskusi santai akhir tahun')`
    );

    await conn.query(
      `INSERT INTO pengumuman (cabang_id, judul, isi, audiens, status_aktif) VALUES
       (1, 'Jadwal Kelas & Penutupan Buku Desember 2026', 'Seluruh kelas English Course berjalan normal hingga 30 Desember 2026. Mohon melengkapi absensi sebelum tutup buku.', 'semua', 1),
       (2, 'Event Spesial Akhir Tahun Cabang 1', 'Siswa Cabang 1 diundang mengikuti Year-End English Movie Day pada 31 Desember 2026.', 'siswa', 1)`
    );

    // 10. Seed 8 Ulasan Siswa (tampil di Landing Page #ulasan)
    const reviewTexts = [
      [5, 'Penjelasan Kak Raka di Matematika & UTBK gampang banget dipahami. Nilai tryoutku naik 120 poin!'],
      [5, 'Tutornya sabar banget, tiap PR yang susah dibimbing pelan-pelan sampai benar-benar paham konsepnya.'],
      [5, 'Jadwalnya fleksibel dan adminnya responsif. Anak jadi lebih semangat belajar dan tidak takut ujian.'],
      [5, 'Sesi privat ke rumah sangat membantu, laporan belajar mingguan juga jelas untuk orang tua.'],
      [4, 'Materi terstruktur dan latihan soal HOTS-nya pas banget dengan kurikulum sekolah.'],
      [5, 'Cabang 1 ruangannya nyaman dan tutor-tutornya ramah serta komunikatif!'],
      [5, 'Anak yang tadinya malas belajar sekarang selalu nunggu jadwal les di EduA.'],
      [5, 'Persiapan UTBK terasa jauh lebih terarah sejak ikut kelas intensif di EduA Pusat.'],
    ];
    const [sampleSesi] = await conn.query("SELECT id FROM sesi_kelas WHERE status = 'selesai' LIMIT 1");
    const sampleSesiId = sampleSesi[0]?.id || 1;
    const allTutors = [...pusatTutors, ...cbg1Tutors];
    for (let rIdx = 0; rIdx < reviewTexts.length; rIdx++) {
      const st = studentsList[rIdx * 10];
      const tt = allTutors[rIdx % allTutors.length];
      await conn.query(
        `INSERT INTO ulasan_sesi (sesi_id, siswa_id, tutor_id, arah_ulasan, rating, komentar)
         VALUES (?, ?, ?, 'siswa_ke_tutor', ?, ?)`,
        [sampleSesiId, st.id, tt.id, reviewTexts[rIdx][0], reviewTexts[rIdx][1]]
      );
    }

    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    await conn.commit();

    const [[{ totalSiswa }]] = await conn.query('SELECT COUNT(*) AS totalSiswa FROM siswa');
    const [[{ pusatSiswa }]] = await conn.query('SELECT COUNT(*) AS pusatSiswa FROM siswa WHERE cabang_id = 1');
    const [[{ cbg1Siswa }]] = await conn.query('SELECT COUNT(*) AS cbg1Siswa FROM siswa WHERE cabang_id = 2');
    const [[{ totalTutor }]] = await conn.query('SELECT COUNT(*) AS totalTutor FROM tutor');
    const [[{ totalSesi }]] = await conn.query('SELECT COUNT(*) AS totalSesi FROM sesi_kelas');
    const [[{ totalTagihan }]] = await conn.query('SELECT COUNT(*) AS totalTagihan FROM tagihan');
    const [[{ extraCount }]] = await conn.query('SELECT COUNT(*) AS extraCount FROM tagihan WHERE extra_session > 0');

    console.log('SEED DESEMBER 2026 SELESAI:', {
      totalSiswa,
      pusatSiswa,
      cbg1Siswa,
      totalTutor,
      totalSesi,
      totalTagihan,
      siswaKelebihanSesi: extraCount,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  });
