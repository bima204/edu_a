-- =====================================================================
-- Database: landingpageedua
-- Aplikasi: EduA Indonesia — Company Profile Bimbel & CMS Admin Panel
-- Encoding: utf8mb4 / utf8mb4_unicode_ci
-- Default Login Admin:
--   Email    : owner@edua.id
--   Password : password123
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `landingpageedua`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `landingpageedua`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- 1. Tabel pengguna_admin
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `pengguna_admin`;
CREATE TABLE `pengguna_admin` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `kata_sandi` VARCHAR(255) NOT NULL,
  `peran` ENUM('admin') NOT NULL DEFAULT 'admin',
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `pengguna_admin` (`nama_lengkap`, `email`, `kata_sandi`, `peran`) VALUES
('Owner EduA Indonesia', 'owner@edua.id', '$2b$10$N9sDJoxIVbeKx4my9i3kXegiUhCVrWdkjjRA/kz.qlLmNRPcGq9Ie', 'admin');

-- ---------------------------------------------------------------------
-- 2. Tabel pengaturan_situs (key-value JSON)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `pengaturan_situs`;
CREATE TABLE `pengaturan_situs` (
  `kunci` VARCHAR(64) NOT NULL,
  `nilai` LONGTEXT NOT NULL,
  `diperbarui_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`kunci`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `pengaturan_situs` (`kunci`, `nilai`) VALUES
('umum', '{"namaBrand":"EduA Indonesia","tagline":"Bimbingan Belajar SD, SMP, SMA, Mahasiswa & Umum","logoUrl":""}'),
('tema', '{"primaryColor":"#142d88","primaryDark":"#0f2167","accentColor":"#e31e24","btnStart":"#142d88","btnEnd":"#1e40af","btnText":"#ffffff","waveLeft":"#dbeafe","waveRight":"#fee2e2"}'),
('hero', '{"eyebrow":"SD · SMP · SMA · Mahasiswa · Umum & Pegawai","judul":"Belajar bareng tutor terbaik. Nilai naik, makin percaya diri.","subjudul":"Bimbingan belajar tatap muka dan online untuk siswa SD, SMP, SMA, mahasiswa, hingga karyawan & umum. Dibimbing tutor ramah dengan jadwal fleksibel.","badgeList":["Tutor Sabar & Berpengalaman","Privat & Kelompok Kecil","Tatap Muka atau Online"],"gambarHeroUrl":"/images/hero-bimbel.jpg","modeKartuKanan":"preview","judulKartuPreview":"Daftar Kelas Trial Gratis","subjudulKartuPreview":"Pilih jenjang belajar dan jadwal yang paling nyaman untukmu."}'),
('tombol', '{"navTeks":"Daftar Sekarang","navLink":"/daftar","navBg":"#142d88","navText":"#ffffff","ctaUtamaTeks":"Daftar Kelas Trial","ctaUtamaLink":"/daftar","ctaUtamaTampil":true,"ctaSekunderTeks":"Lihat Program","ctaSekunderLink":"#program","ctaSekunderTampil":true,"ctaSekunderBg":"#ffffff","ctaSekunderText":"#0f172a","ctaSekunderBorder":"#e2e8f0"}'),
('tentang', '{"eyebrow":"TENTANG EDUA INDONESIA","judul":"Teman Belajar Terpercaya dari SD hingga Dunia Kerja","deskripsi":"EduA Indonesia adalah lembaga bimbingan belajar yang menghadirkan tutor-tutor berpengalaman, komunikatif, dan sabar untuk mendampingi setiap proses belajar siswa. Mulai dari pendampingan PR harian SD & SMP, persiapan ujian dan UTBK/SNBT SMA, hingga bimbingan mata kuliah mahasiswa dan kelas keterampilan untuk umum maupun pegawai.","paragraf2":"Kami percaya setiap peserta belajar punya gaya dan ritme masing-masing. Karena itu, kelas dirancang fleksibel — tersedia pilihan privat 1-on-1, kelompok kecil, tatap muka di cabang maupun rumah, serta kelas online interaktif.","gambarUrl":"/images/program-sma-utbk.jpg","poinKeunggulan":["Tersedia untuk SD, SMP, SMA, Mahasiswa & Umum/Pegawai","Tutor terseleksi, ramah, dan menguasai materi","Laporan perkembangan belajar rutin untuk orang tua","Jadwal belajar fleksibel bisa request jam & hari"]}'),
('visi_misi', '{"eyebrow":"VISI & MISI","judulSection":"Komitmen Kami untuk Masa Depan Pelajar Indonesia","visiJudul":"Visi Kami","visiIsi":"Menjadi bimbingan belajar pilihan utama keluarga dan profesional Indonesia yang mencetak generasi cerdas, percaya diri, dan siap menghadapi tantangan akademik maupun karier.","misiJudul":"Misi Kami","misiList":["Menghadirkan tutor berkualitas yang mengajar dengan sabar, menyenangkan, dan mudah dipahami.","Menyediakan program belajar terstruktur untuk jenjang SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai.","Memberikan fleksibilitas waktu, tempat, dan metode belajar sesuai kebutuhan setiap peserta.","Mendampingi peningkatan nilai rapor, kelulusan ujian, UTBK/SNBT, dan kompetensi kerja secara nyata."]}'),
('statistik', '{"items":[{"angka":"5.000+","label":"Siswa & Alumni"},{"angka":"180+","label":"Tutor Aktif"},{"angka":"95%","label":"Siswa Naik Nilai"},{"angka":"45+","label":"Area & Cabang"}]}'),
('cta', '{"judul":"Siap Mulai Belajar Bareng Tutor EduA?","subjudul":"Daftar kelas konsultasi & trial sekarang. Tersedia untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.","tombolTeks":"Daftar Sekarang","tombolLink":"/daftar","tombolBg":"#ffffff","tombolText":"#0f2167"}'),
('kontak', '{"eyebrow":"PENDAFTARAN & KONTAK","judul":"Konsultasi Program & Jadwal Belajar","subjudul":"Tanyakan biaya, pilihan tutor, atau jadwal kelas untuk jenjang SD, SMP, SMA, Mahasiswa, maupun Umum & Pegawai. Tim EduA siap membantu.","alamat":"Jl. Pendidikan Raya No. 88, Bandung, Jawa Barat","email":"owner@edua.id","telepon":"+62 812-3456-7890","whatsapp":"6281234567890","jamOperasional":"Senin - Sabtu, 08.00 - 20.00 WIB","instagram":"https://instagram.com","facebook":"https://facebook.com","youtube":"https://youtube.com","linkedin":"https://linkedin.com"}'),
('footer', '{"deskripsi":"Lembaga bimbingan belajar terpercaya untuk SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai. Belajar lebih nyaman, terarah, dan berprestasi.","copyright":"© 2026 EduA Indonesia"}');

-- ---------------------------------------------------------------------
-- 3. Tabel fitur_layanan (Program & Keunggulan Bimbel)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `fitur_layanan`;
CREATE TABLE `fitur_layanan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(140) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `ikon` VARCHAR(60) NOT NULL DEFAULT 'GraduationCap',
  `kategori` VARCHAR(60) NOT NULL DEFAULT 'Program',
  `warna_badge` VARCHAR(20) NOT NULL DEFAULT '#142d88',
  `urutan` INT NOT NULL DEFAULT 0,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `fitur_layanan` (`judul`, `deskripsi`, `ikon`, `kategori`, `warna_badge`, `urutan`, `status_aktif`) VALUES
('Bimbel SD & MI', 'Pendampingan PR, Calistung, Matematika, IPA, dan Bahasa Inggris dengan metode bermain sambil belajar yang menyenangkan.', 'BookOpen', 'SD', '#e31e24', 1, 1),
('Bimbel SMP & MTs', 'Penguatan konsep mata pelajaran inti, persiapan ulangan harian, PTS/PAS, dan bimbingan masuk SMA favorit.', 'GraduationCap', 'SMP', '#142d88', 2, 1),
('Bimbel SMA, SMK & UTBK', 'Fokus pendalaman materi Matematika, Fisika, Kimia, Ekonomi, Bahasa Inggris, serta tryout dan strategi lolos PTN impian.', 'Award', 'SMA', '#1e40af', 3, 1),
('Bimbingan Mahasiswa', 'Pendampingan mata kuliah jurusan, statistik, kalkulus, persiapan TOEFL/IELTS, hingga konsultasi penulisan tugas akhir.', 'Sparkles', 'Mahasiswa', '#059669', 4, 1),
('Kelas Umum & Pegawai', 'Pelatihan Bahasa Inggris kerja, Excel & perkantoran, serta persiapan tes CPNS/BUMN untuk karyawan dan masyarakat umum.', 'Users', 'Umum & Pegawai', '#0f2167', 5, 1),
('Privat & Online Fleksibel', 'Bebas pilih belajar 1-on-1 di rumah, kelompok kecil di cabang, atau kelas online interaktif sesuai jadwalmu.', 'Clock', 'Metode', '#d97706', 6, 1);

-- ---------------------------------------------------------------------
-- 4. Tabel galeri_foto (Foto Tutor & Siswa Asli)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `galeri_foto`;
CREATE TABLE `galeri_foto` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(140) NOT NULL,
  `kategori` VARCHAR(60) NOT NULL DEFAULT 'Kegiatan',
  `deskripsi` TEXT,
  `url_gambar` VARCHAR(255) NOT NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `galeri_foto` (`judul`, `kategori`, `deskripsi`, `url_gambar`, `urutan`, `status_aktif`) VALUES
('Bimbingan Privat SMA', 'SMA & UTBK', 'Sesi belajar 1-on-1 bersama tutor ramah untuk pendalaman materi sekolah dan persiapan ujian.', '/images/hero-bimbel.jpg', 1, 1),
('Kelas Ceria SD & SMP', 'SD & SMP', 'Pendampingan belajar siswa berseragam SD dan SMP dengan metode interaktif yang mudah dipahami.', '/images/program-sd-smp.jpg', 2, 1),
('Pembahasan Soal Matematika SMA', 'SMA & UTBK', 'Diskusi konsep dan trik cepat menyelesaikan soal ujian serta UTBK/SNBT bersama tutor ahli.', '/images/program-sma-utbk.jpg', 3, 1),
('Mentoring Mahasiswa & Pegawai', 'Mahasiswa & Umum', 'Kelas fleksibel untuk mahasiswa dan karyawan yang ingin meningkatkan kemampuan akademik maupun kerja.', '/images/program-mahasiswa-umum.jpg', 4, 1);

-- ---------------------------------------------------------------------
-- 5. Tabel pesan_kontak
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `pesan_kontak`;
CREATE TABLE `pesan_kontak` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `telepon` VARCHAR(40) DEFAULT '',
  `subjek` VARCHAR(180) DEFAULT '',
  `pesan` TEXT NOT NULL,
  `sudah_dibaca` TINYINT(1) NOT NULL DEFAULT 0,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. Tabel akun_siswa (Portal Siswa & Orang Tua)
-- Default Demo Siswa:
--   Email    : siswa@edua.id
--   Password : password123
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `tagihan_siswa`;
DROP TABLE IF EXISTS `laporan_belajar`;
DROP TABLE IF EXISTS `akun_siswa`;

CREATE TABLE `akun_siswa` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `kata_sandi` VARCHAR(255) NOT NULL,
  `telepon` VARCHAR(40) DEFAULT '',
  `jenjang` VARCHAR(60) NOT NULL DEFAULT 'SMA / SMK',
  `cabang` VARCHAR(100) DEFAULT 'Bandung Pusat',
  `nama_ortu` VARCHAR(120) DEFAULT '',
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_siswa_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `akun_siswa` (`nama_lengkap`, `email`, `kata_sandi`, `telepon`, `jenjang`, `cabang`, `nama_ortu`) VALUES
('Nadia Kusuma', 'siswa@edua.id', '$2b$10$N9sDJoxIVbeKx4my9i3kXegiUhCVrWdkjjRA/kz.qlLmNRPcGq9Ie', '081298765432', 'SMA / SMK', 'Bandung Pusat', 'Bapak Hendra Kusuma');

-- ---------------------------------------------------------------------
-- 7. Tabel laporan_belajar (Perkembangan & Report Belajar Siswa)
-- ---------------------------------------------------------------------
CREATE TABLE `laporan_belajar` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `siswa_id` INT UNSIGNED NOT NULL,
  `mata_pelajaran` VARCHAR(100) NOT NULL,
  `nama_tutor` VARCHAR(120) NOT NULL,
  `tanggal` DATE NOT NULL,
  `skor` INT UNSIGNED NOT NULL DEFAULT 80,
  `kehadiran` ENUM('Hadir', 'Izin', 'Alpa') NOT NULL DEFAULT 'Hadir',
  `catatan` TEXT,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_laporan_siswa` (`siswa_id`),
  CONSTRAINT `fk_laporan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `akun_siswa`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `laporan_belajar` (`siswa_id`, `mata_pelajaran`, `nama_tutor`, `tanggal`, `skor`, `kehadiran`, `catatan`) VALUES
(1, 'Matematika Wajib', 'Kak Raka Pratama', '2026-12-01', 84, 'Hadir', 'Pemahaman fungsi kuadrat meningkat pesat. Latihan soal cerita perlu diperbanyak.'),
(1, 'Bahasa Inggris', 'Kak Sinta Dewi', '2026-12-04', 90, 'Hadir', 'Sangat aktif saat sesi reading comprehension dan grammar tenses sudah rapi.'),
(1, 'Fisika', 'Kak Dimas Wijaya', '2026-12-08', 88, 'Hadir', 'Sudah lancar mengerjakan soal kinematika dan hukum Newton. Pertahankan!');

-- ---------------------------------------------------------------------
-- 8. Tabel tagihan_siswa (Tagihan & Pembayaran Bimbel)
-- ---------------------------------------------------------------------
CREATE TABLE `tagihan_siswa` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `siswa_id` INT UNSIGNED NOT NULL,
  `judul_tagihan` VARCHAR(150) NOT NULL,
  `periode` VARCHAR(60) NOT NULL,
  `nominal` INT UNSIGNED NOT NULL,
  `status` ENUM('belum_bayar', 'menunggu_verifikasi', 'lunas') NOT NULL DEFAULT 'belum_bayar',
  `bukti_url` VARCHAR(255) DEFAULT '',
  `jatuh_tempo` DATE DEFAULT NULL,
  `dibayar_pada` DATETIME DEFAULT NULL,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tagihan_siswa` (`siswa_id`),
  CONSTRAINT `fk_tagihan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `akun_siswa`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tagihan_siswa` (`siswa_id`, `judul_tagihan`, `periode`, `nominal`, `status`, `bukti_url`, `jatuh_tempo`, `dibayar_pada`) VALUES
(1, 'SPP Paket SMA & UTBK', 'November 2026', 650000, 'lunas', '', '2026-11-10', '2026-11-05 14:20:00'),
(1, 'SPP Paket SMA & UTBK', 'Desember 2026', 650000, 'belum_bayar', '', '2026-12-20', NULL);

SET FOREIGN_KEY_CHECKS = 1;
