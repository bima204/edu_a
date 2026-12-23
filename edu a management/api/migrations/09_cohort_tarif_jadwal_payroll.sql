-- ============================================================================
-- Migrasi 09: Cohort (Legacy vs New), Master Tarif Dinamis, Jadwal Rombel/Private,
--             Kehadiran Multi-Siswa, Over-Session Charge, Payroll Otomatis, & WA Templates
-- ============================================================================

-- 1. Penanda Legacy vs New & Preferensi Ortu di tabel siswa
ALTER TABLE siswa
  ADD COLUMN IF NOT EXISTS cohort_type ENUM('LEGACY', 'NEW') NOT NULL DEFAULT 'NEW',
  ADD COLUMN IF NOT EXISTS is_legacy TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS billing_reminder_type ENUM('AWAL_BULAN', 'AKHIR_BULAN', 'MANUAL') NOT NULL DEFAULT 'AWAL_BULAN',
  ADD COLUMN IF NOT EXISTS report_frequency ENUM('MINGGUAN', 'PER_SEMESTER') NOT NULL DEFAULT 'MINGGUAN',
  ADD COLUMN IF NOT EXISTS tipe_kelas_utama ENUM('REGULER', 'PRIVATE') NOT NULL DEFAULT 'REGULER',
  ADD COLUMN IF NOT EXISTS kuota_sesi_bulanan INT NOT NULL DEFAULT 8;

-- 2. Penanda Legacy vs New di tabel tutor
ALTER TABLE tutor
  ADD COLUMN IF NOT EXISTS cohort_type ENUM('LEGACY', 'NEW') NOT NULL DEFAULT 'NEW',
  ADD COLUMN IF NOT EXISTS is_legacy TINYINT(1) NOT NULL DEFAULT 0;

-- 3. Master Data Tarif Siswa Dinamis (Matriks: Cohort x Tipe Kelas x Jenjang)
CREATE TABLE IF NOT EXISTS master_tarif_siswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_tarif VARCHAR(120) NOT NULL,
  cohort_type ENUM('LEGACY', 'NEW') NOT NULL DEFAULT 'NEW',
  tipe_kelas ENUM('REGULER', 'PRIVATE') NOT NULL DEFAULT 'REGULER',
  jenjang ENUM('SD', 'SMP', 'SMA', 'UMUM') NOT NULL DEFAULT 'SD',
  kuota_sesi INT NOT NULL DEFAULT 8,
  frekuensi_mingguan INT NOT NULL DEFAULT 2,
  tarif_paket DECIMAL(12,2) NOT NULL DEFAULT 0,
  tarif_extra_sesi DECIMAL(12,2) NOT NULL DEFAULT 0,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_tarif_matrix (cohort_type, tipe_kelas, jenjang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO master_tarif_siswa (nama_tarif, cohort_type, tipe_kelas, jenjang, kuota_sesi, frekuensi_mingguan, tarif_paket, tarif_extra_sesi) VALUES
  ('Reguler SD (Siswa Lama)', 'LEGACY', 'REGULER', 'SD', 8, 2, 0, 0),
  ('Reguler SMP (Siswa Lama)', 'LEGACY', 'REGULER', 'SMP', 8, 2, 0, 0),
  ('Reguler SMA (Siswa Lama)', 'LEGACY', 'REGULER', 'SMA', 8, 2, 0, 0),
  ('Private SD (Siswa Lama)', 'LEGACY', 'PRIVATE', 'SD', 8, 2, 0, 0),
  ('Private SMP (Siswa Lama)', 'LEGACY', 'PRIVATE', 'SMP', 8, 2, 0, 0),
  ('Private SMA (Siswa Lama)', 'LEGACY', 'PRIVATE', 'SMA', 8, 2, 0, 0),
  ('Reguler SD (Siswa Baru)', 'NEW', 'REGULER', 'SD', 8, 2, 0, 0),
  ('Reguler SMP (Siswa Baru)', 'NEW', 'REGULER', 'SMP', 8, 2, 0, 0),
  ('Reguler SMA (Siswa Baru)', 'NEW', 'REGULER', 'SMA', 8, 2, 0, 0),
  ('Reguler Umum/TOEFL (Siswa Baru)', 'NEW', 'REGULER', 'UMUM', 8, 2, 0, 0),
  ('Private SD (Siswa Baru)', 'NEW', 'PRIVATE', 'SD', 8, 2, 0, 0),
  ('Private SMP (Siswa Baru)', 'NEW', 'PRIVATE', 'SMP', 8, 2, 0, 0),
  ('Private SMA (Siswa Baru)', 'NEW', 'PRIVATE', 'SMA', 8, 2, 0, 0),
  ('Private Umum/TOEFL (Siswa Baru)', 'NEW', 'PRIVATE', 'UMUM', 8, 2, 0, 0);

-- 4. Master Rate Payroll Tutor (Reguler berbasis Kuota 10 Siswa; Private per sesi + Transport)
CREATE TABLE IF NOT EXISTS master_rate_payroll (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_rate VARCHAR(120) NOT NULL,
  tutor_cohort ENUM('LEGACY', 'NEW') NOT NULL DEFAULT 'NEW',
  tipe_kelas ENUM('REGULER', 'PRIVATE') NOT NULL DEFAULT 'REGULER',
  jenjang ENUM('SD', 'SMP', 'SMA', 'UMUM') NOT NULL DEFAULT 'SD',
  basis_kuota_siswa INT NOT NULL DEFAULT 10,
  frekuensi_mingguan INT NOT NULL DEFAULT 2,
  tarif_dasar DECIMAL(12,2) NOT NULL DEFAULT 0,
  tarif_private_sesi DECIMAL(12,2) NOT NULL DEFAULT 0,
  transport_fee_default DECIMAL(12,2) NOT NULL DEFAULT 0,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payroll_matrix (tutor_cohort, tipe_kelas, jenjang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO master_rate_payroll (nama_rate, tutor_cohort, tipe_kelas, jenjang, basis_kuota_siswa, frekuensi_mingguan, tarif_dasar, tarif_private_sesi, transport_fee_default) VALUES
  ('Reguler SD - Tutor Lama (per 10 siswa)', 'LEGACY', 'REGULER', 'SD', 10, 2, 0, 0, 0),
  ('Reguler SMP - Tutor Lama (per 10 siswa)', 'LEGACY', 'REGULER', 'SMP', 10, 2, 0, 0, 0),
  ('Reguler SMA - Tutor Lama (per 10 siswa)', 'LEGACY', 'REGULER', 'SMA', 10, 2, 0, 0, 0),
  ('Private SD - Tutor Lama (per sesi)', 'LEGACY', 'PRIVATE', 'SD', 1, 2, 0, 0, 15000),
  ('Private SMP - Tutor Lama (per sesi)', 'LEGACY', 'PRIVATE', 'SMP', 1, 2, 0, 0, 15000),
  ('Private SMA - Tutor Lama (per sesi)', 'LEGACY', 'PRIVATE', 'SMA', 1, 2, 0, 0, 15000),
  ('Reguler SD - Tutor Baru (per 10 siswa)', 'NEW', 'REGULER', 'SD', 10, 2, 0, 0, 0),
  ('Reguler SMP - Tutor Baru (per 10 siswa)', 'NEW', 'REGULER', 'SMP', 10, 2, 0, 0, 0),
  ('Reguler SMA - Tutor Baru (per 10 siswa)', 'NEW', 'REGULER', 'SMA', 10, 2, 0, 0, 0),
  ('Private SD - Tutor Baru (per sesi)', 'NEW', 'PRIVATE', 'SD', 1, 2, 0, 0, 15000),
  ('Private SMP - Tutor Baru (per sesi)', 'NEW', 'PRIVATE', 'SMP', 1, 2, 0, 0, 15000),
  ('Private SMA - Tutor Baru (per sesi)', 'NEW', 'PRIVATE', 'SMA', 1, 2, 0, 0, 15000);

-- 5. Rombel / Class Group (1 Sesi : Banyak Siswa untuk Kelas Reguler)
CREATE TABLE IF NOT EXISTS rombel_kelas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cabang_id INT NOT NULL DEFAULT 1,
  nama_rombel VARCHAR(100) NOT NULL,
  jenjang ENUM('SD', 'SMP', 'SMA', 'UMUM') NOT NULL DEFAULT 'SD',
  mapel_id INT NULL,
  tutor_id INT NULL,
  frekuensi_mingguan INT NOT NULL DEFAULT 2,
  ruangan_atau_link VARCHAR(150) NULL,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rombel_anggota (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rombel_id INT NOT NULL,
  siswa_id INT NOT NULL,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_rombel_siswa (rombel_id, siswa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Jadwal Rutin Mingguan (Recurring Template)
CREATE TABLE IF NOT EXISTS jadwal_rutin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cabang_id INT NOT NULL DEFAULT 1,
  tipe_kelas ENUM('REGULER', 'PRIVATE') NOT NULL DEFAULT 'REGULER',
  rombel_id INT NULL,
  siswa_id INT NULL,
  tutor_id INT NOT NULL,
  mapel_id INT NULL,
  hari ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu') NOT NULL DEFAULT 'Senin',
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  lokasi ENUM('DI_TEMPAT', 'DI_RUMAH_SISWA', 'ONLINE') NOT NULL DEFAULT 'DI_TEMPAT',
  nama_lokasi VARCHAR(150) NULL,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Penyesuaian sesi_kelas & tabel kehadiran per siswa (untuk kelas Reguler multi-siswa & Private)
ALTER TABLE sesi_kelas
  ADD COLUMN IF NOT EXISTS tipe_kelas ENUM('REGULER', 'PRIVATE') NOT NULL DEFAULT 'PRIVATE',
  ADD COLUMN IF NOT EXISTS rombel_id INT NULL,
  ADD COLUMN IF NOT EXISTS jadwal_rutin_id INT NULL,
  ADD COLUMN IF NOT EXISTS lokasi ENUM('DI_TEMPAT', 'DI_RUMAH_SISWA', 'ONLINE') NOT NULL DEFAULT 'DI_TEMPAT',
  ADD COLUMN IF NOT EXISTS transport_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_rescheduled TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS catatan_reschedule VARCHAR(255) NULL;

CREATE TABLE IF NOT EXISTS sesi_kehadiran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT NOT NULL,
  siswa_id INT NOT NULL,
  status_hadir ENUM('HADIR', 'ALPA', 'IZIN', 'SAKIT') NOT NULL DEFAULT 'HADIR',
  catatan VARCHAR(255) NULL,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sesi_siswa (sesi_id, siswa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Kolom Over-Session Charge pada tabel tagihan
ALTER TABLE tagihan
  ADD COLUMN IF NOT EXISTS periode_bulan VARCHAR(7) NULL,
  ADD COLUMN IF NOT EXISTS jumlah_hadir INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS kuota_paket INT NOT NULL DEFAULT 8,
  ADD COLUMN IF NOT EXISTS extra_session INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS extra_charge DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS catatan_tagihan VARCHAR(255) NULL;

-- 9. Template & Log Pusat Komunikasi Orang Tua (WA Blast)
CREATE TABLE IF NOT EXISTS wa_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(60) NOT NULL UNIQUE,
  nama_template VARCHAR(120) NOT NULL,
  kategori ENUM('TAGIHAN', 'JADWAL', 'ABSENSI', 'UMUM') NOT NULL DEFAULT 'UMUM',
  isi_pesan TEXT NOT NULL,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO wa_templates (kode, nama_template, kategori, isi_pesan) VALUES
  ('TAGIHAN_AWAL_BULAN', 'Pengingat Tagihan Awal Bulan', 'TAGIHAN', 'Halo Bapak/Ibu {{nama_ortu}}, mengingatkan tagihan bimbel EduA untuk ananda {{nama_siswa}} ({{jenjang}}) sebesar Rp {{nominal_tagihan}}. Total hadir bulan ini: {{total_sesi}} sesi (kelebihan {{extra_sesi}} sesi). Terima kasih.'),
  ('TAGIHAN_AKHIR_BULAN', 'Pengingat Tagihan Akhir Bulan & Extra Sesi', 'TAGIHAN', 'Halo Bapak/Ibu {{nama_ortu}}, berikut rekap tagihan akhir bulan ananda {{nama_siswa}} ({{jenjang}}). Total hadir: {{total_sesi}} sesi (extra {{extra_sesi}} sesi). Total tagihan: Rp {{nominal_tagihan}}. Mohon konfirmasi pembayarannya ya.'),
  ('PENGINGAT_JADWAL', 'Pengingat Jadwal Kelas Terdekat', 'JADWAL', 'Halo Bapak/Ibu {{nama_ortu}}, mengingatkan jadwal belajar ananda {{nama_siswa}} berikutnya pada {{jadwal_berikutnya}}. Mohon dipersiapkan ya, terima kasih!'),
  ('TINDAK_LANJUT_ABSENSI', 'Tindak Lanjut Siswa Tidak Hadir / Alpa', 'ABSENSI', 'Halo Bapak/Ibu {{nama_ortu}}, kami informasikan bahwa ananda {{nama_siswa}} ({{jenjang}}) berstatus {{status_absen}} pada sesi hari ini. Boleh kami tahu kendala atau kabarnya? Terima kasih.');

CREATE TABLE IF NOT EXISTS wa_blast_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT NULL,
  no_tujuan VARCHAR(40) NOT NULL,
  kategori VARCHAR(40) NOT NULL DEFAULT 'UMUM',
  isi_pesan TEXT NOT NULL,
  dikirim_oleh INT NULL,
  dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
