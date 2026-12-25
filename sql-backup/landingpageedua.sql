-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: landingpageedua
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `akun_siswa`
--

DROP TABLE IF EXISTS `akun_siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `akun_siswa` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_lengkap` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `telepon` varchar(40) DEFAULT '',
  `jenjang` varchar(60) NOT NULL DEFAULT 'SMA / SMK',
  `cabang` varchar(100) DEFAULT 'Bandung Pusat',
  `nama_ortu` varchar(120) DEFAULT '',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_siswa_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `akun_siswa`
--

LOCK TABLES `akun_siswa` WRITE;
/*!40000 ALTER TABLE `akun_siswa` DISABLE KEYS */;
INSERT INTO `akun_siswa` VALUES (1,'Nadia Kusuma','siswa@edua.id','$2b$10$N9sDJoxIVbeKx4my9i3kXegiUhCVrWdkjjRA/kz.qlLmNRPcGq9Ie','081298765432','SMA / SMK','Bandung Pusat','Bapak Hendra Kusuma','2026-12-13 09:41:28','2026-12-13 09:41:28');
/*!40000 ALTER TABLE `akun_siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fitur_layanan`
--

DROP TABLE IF EXISTS `fitur_layanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `fitur_layanan` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `judul` varchar(140) NOT NULL,
  `deskripsi` text NOT NULL,
  `ikon` varchar(60) NOT NULL DEFAULT 'GraduationCap',
  `kategori` varchar(60) NOT NULL DEFAULT 'Program',
  `warna_badge` varchar(20) NOT NULL DEFAULT '#142d88',
  `urutan` int(11) NOT NULL DEFAULT 0,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fitur_layanan`
--

LOCK TABLES `fitur_layanan` WRITE;
/*!40000 ALTER TABLE `fitur_layanan` DISABLE KEYS */;
INSERT INTO `fitur_layanan` VALUES (1,'Certified Tutor','Certified Tutor yang capable, berpengalaman, dan ramah di bidangnya.','award','Pengajar','blue',1,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(2,'Audio & Video Lengkap','Fasilitas audio dan video lengkap di setiap ruang kelas untuk pembelajaran interaktif.','monitor','Fasilitas','navy',2,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(3,'Kindergarten Cambridge','Materi Kindergarten Cambridge khusus untuk jenjang Preschool.','book','Kurikulum','amber',3,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(4,'Kids Corner Pearson Australia','Materi Kids Corner produksi Pearson Australia khusus untuk Children (SD).','sparkles','Kurikulum','emerald',4,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(5,'CEFR Cambridge English','Materi standar internasional CEFR Cambridge English untuk Teens & Adults.','globe','Kurikulum','blue',5,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(6,'Fokus Conversation','Fokus pembelajaran umum pada kelancaran percakapan (conversation) sehari-hari.','message','Metode','red',6,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(7,'Pendampingan Mid & Final Test','Pendampingan materi sekolah secara intensif untuk persiapan mid test dan final test.','check','Akademik','emerald',7,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(8,'Free Screening & Konsultasi','Gratis Screening Class / pre-test penempatan level dan konsultasi belajar.','compass','Layanan','amber',8,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(9,'Bebas Request Jam & Materi','Bebas request jam belajar (13.00 / 14.30 / 16.00 / 18.30) & fokus materi khusus Private Class.','clock','Fleksibel','navy',9,1,'2026-12-24 11:48:06','2026-12-24 11:48:06'),(10,'Materi Matematika Reguler & Privat','Untuk materi matematika reguler: sesuai materi sekolah; untuk privat: sesuai request.','target','Matematika','red',10,1,'2026-12-24 11:48:06','2026-12-24 12:21:22');
/*!40000 ALTER TABLE `fitur_layanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `galeri_foto`
--

DROP TABLE IF EXISTS `galeri_foto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `galeri_foto` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `judul` varchar(140) NOT NULL,
  `kategori` varchar(60) NOT NULL DEFAULT 'Kegiatan',
  `deskripsi` text DEFAULT NULL,
  `url_gambar` varchar(255) NOT NULL,
  `urutan` int(11) NOT NULL DEFAULT 0,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `galeri_foto`
--

LOCK TABLES `galeri_foto` WRITE;
/*!40000 ALTER TABLE `galeri_foto` DISABLE KEYS */;
INSERT INTO `galeri_foto` VALUES (1,'Bimbingan Privat SMA','SMA & UTBK','Sesi belajar 1-on-1 bersama tutor ramah untuk pendalaman materi sekolah dan persiapan ujian.','/images/hero-bimbel.jpg',1,1,'2026-12-13 09:41:28'),(2,'Kelas Ceria SD & SMP','SD & SMP','Pendampingan belajar siswa berseragam SD dan SMP dengan metode interaktif yang mudah dipahami.','/images/program-sd-smp.jpg',2,1,'2026-12-13 09:41:28'),(3,'Pembahasan Soal Matematika SMA','SMA & UTBK','Diskusi konsep dan trik cepat menyelesaikan soal ujian serta UTBK/SNBT bersama tutor ahli.','/images/program-sma-utbk.jpg',3,1,'2026-12-13 09:41:28'),(4,'Mentoring Mahasiswa & Pegawai','Mahasiswa & Umum','Kelas fleksibel untuk mahasiswa dan karyawan yang ingin meningkatkan kemampuan akademik maupun kerja.','/images/program-mahasiswa-umum.jpg',4,1,'2026-12-13 09:41:28'),(5,'Kelas Privat SMA Intensif','SMA & UTBK','Sesi 1-on-1 bersama tutor ramah untuk pendalaman materi dan persiapan ujian sekolah.','/images/hero-bimbel.jpg',5,1,'2026-12-21 16:31:46'),(6,'Pendampingan PR SD & SMP','SD & SMP','Belajar ceria membangun fondasi logika matematika, IPA, dan bahasa sejak dini.','/images/program-sd-smp.jpg',6,1,'2026-12-21 16:31:46'),(7,'Bedah Soal & Tryout UTBK','SMA & UTBK','Pembahasan strategi cepat dan simulasi UTBK/SNBT berwaktu menuju PTN impian.','/images/program-sma-utbk.jpg',7,1,'2026-12-21 16:31:46'),(8,'Mentoring Mahasiswa & Karier','Mahasiswa & Umum','Diskusi tugas akhir, TOEFL, Excel, dan persiapan CPNS dengan jadwal fleksibel.','/images/program-mahasiswa-umum.jpg',8,1,'2026-12-21 16:31:46');
/*!40000 ALTER TABLE `galeri_foto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `laporan_belajar`
--

DROP TABLE IF EXISTS `laporan_belajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `laporan_belajar` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `siswa_id` int(10) unsigned NOT NULL,
  `mata_pelajaran` varchar(100) NOT NULL,
  `nama_tutor` varchar(120) NOT NULL,
  `tanggal` date NOT NULL,
  `skor` int(10) unsigned NOT NULL DEFAULT 80,
  `kehadiran` enum('Hadir','Izin','Alpa') NOT NULL DEFAULT 'Hadir',
  `catatan` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_laporan_siswa` (`siswa_id`),
  CONSTRAINT `fk_laporan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `akun_siswa` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `laporan_belajar`
--

LOCK TABLES `laporan_belajar` WRITE;
/*!40000 ALTER TABLE `laporan_belajar` DISABLE KEYS */;
INSERT INTO `laporan_belajar` VALUES (1,1,'Matematika Wajib','Kak Raka Pratama','2026-12-01',84,'Hadir','Pemahaman fungsi kuadrat meningkat pesat. Latihan soal cerita perlu diperbanyak.','2026-12-13 09:41:28'),(2,1,'Bahasa Inggris','Kak Sinta Dewi','2026-12-04',90,'Hadir','Sangat aktif saat sesi reading comprehension dan grammar tenses sudah rapi.','2026-12-13 09:41:28'),(3,1,'Fisika','Kak Dimas Wijaya','2026-12-08',88,'Hadir','Sudah lancar mengerjakan soal kinematika dan hukum Newton. Pertahankan!','2026-12-13 09:41:28');
/*!40000 ALTER TABLE `laporan_belajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengaturan_situs`
--

DROP TABLE IF EXISTS `pengaturan_situs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengaturan_situs` (
  `kunci` varchar(64) NOT NULL,
  `nilai` longtext NOT NULL,
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`kunci`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengaturan_situs`
--

LOCK TABLES `pengaturan_situs` WRITE;
/*!40000 ALTER TABLE `pengaturan_situs` DISABLE KEYS */;
INSERT INTO `pengaturan_situs` VALUES ('cta','{\"judul\":\"Siap Mulai Belajar Bareng Tutor EduA?\",\"subjudul\":\"Daftar kelas konsultasi & trial sekarang. Tersedia untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.\",\"tombolTeks\":\"Daftar via WhatsApp / Form\",\"tombolLink\":\"/daftar\",\"tombolBg\":\"#ffffff\",\"tombolText\":\"#0f2167\",\"waTeks\":\"Konsultasi gratis via WhatsApp →\",\"waPesan\":\"Halo EduA Indonesia, saya ingin mendaftar kelas konsultasi & trial. Boleh dibantu informasi program, jadwal, dan biayanya?\"}','2026-12-24 14:01:24'),('footer','{\"deskripsi\":\"Lembaga bimbingan belajar terpercaya untuk SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai. Belajar lebih nyaman, terarah, dan berprestasi.\",\"copyright\":\"© 2026 EduA Indonesia\",\"judulHalaman\":\"Halaman\",\"halamanLinks\":[{\"label\":\"Program\",\"href\":\"#program\"},{\"label\":\"Keunggulan\",\"href\":\"#fitur\"},{\"label\":\"Tentang\",\"href\":\"#tentang\"},{\"label\":\"Visi & Misi\",\"href\":\"#visi-misi\"},{\"label\":\"Tutor\",\"href\":\"#tutor\"},{\"label\":\"Galeri\",\"href\":\"#galeri\"},{\"label\":\"Kontak\",\"href\":\"#kontak\"}],\"judulPortal\":\"Portal & Program\",\"portalLinks\":[{\"label\":\"Daftar Siswa Baru\",\"href\":\"/daftar\",\"highlight\":true,\"waMessage\":\"\"},{\"label\":\"Portal Siswa & Tutor\",\"href\":\"/login\",\"highlight\":false,\"waMessage\":\"\"},{\"label\":\"SD & SMP\",\"href\":\"#program\",\"highlight\":false,\"waMessage\":\"\"},{\"label\":\"SMA & UTBK\",\"href\":\"#program\",\"highlight\":false,\"waMessage\":\"\"},{\"label\":\"Mahasiswa & Umum\",\"href\":\"#program\",\"highlight\":false,\"waMessage\":\"\"},{\"label\":\"Konsultasi Program\",\"href\":\"whatsapp\",\"highlight\":false,\"waMessage\":\"Halo EduA Indonesia, saya ingin mendaftar kelas di EduA. Boleh dibantu informasi program dan jadwalnya?\"}],\"judulKontak\":\"Kontak\",\"kembaliKeAtas\":\"Kembali ke atas ↑\"}','2026-12-24 14:01:24'),('galeri','{\"eyebrow\":\"Galeri · Suasana Belajar\",\"judulBaris1\":\"Suasana belajar\",\"judulBaris2\":\"di EduA.\",\"deskripsi\":\"Momen nyata dari kelas privat, kelompok kecil, dan sesi online — tempat siswa berlatih tanpa takut salah.\",\"infoLabel\":\"{count} foto · satu kelas\",\"semuaLabel\":\"Semua\",\"footerKiri\":\"Setiap sesi punya cerita.\",\"footerKanan\":\"Tekan & geser foto untuk mengayun · Klik untuk memperbesar\",\"kosongTeks\":\"Belum ada foto galeri yang ditampilkan.\"}','2026-12-24 14:01:24'),('header','{\"navItems\":[{\"label\":\"Program\",\"href\":\"#program\"},{\"label\":\"Keunggulan\",\"href\":\"#fitur\"},{\"label\":\"Tentang\",\"href\":\"#tentang\"},{\"label\":\"Visi & Misi\",\"href\":\"#visi-misi\"},{\"label\":\"Tutor\",\"href\":\"#tutor\"},{\"label\":\"Galeri\",\"href\":\"#galeri\"},{\"label\":\"Kontak\",\"href\":\"#kontak\"}],\"loginTeks\":\"Masuk\",\"loginLink\":\"/login\",\"menuBukaTeks\":\"Menu\",\"menuTutupTeks\":\"Tutup\"}','2026-12-24 14:01:24'),('hero','{\"eyebrow\":\"SD · SMP · SMA · Mahasiswa · Umum & Pegawai\",\"judul\":\"\",\"subjudul\":\"Bimbingan belajar tatap muka dan online untuk siswa SD, SMP, SMA, mahasiswa, hingga karyawan & umum. Dibimbing tutor ramah dengan jadwal fleksibel.\",\"badgeList\":[\"Tutor Sabar & Berpengalaman\",\"Privat & Kelompok Kecil\",\"Tatap Muka atau Online\"],\"gambarHeroUrl\":\"\",\"modeKartuKanan\":\"preview\",\"judulKartuPreview\":\"Daftar Kelas Trial Gratis\",\"subjudulKartuPreview\":\"Pilih jenjang belajar dan jadwal yang paling nyaman untukmu.\",\"labelNama\":\"Nama kamu\",\"placeholderNama\":\"Nama kamu (opsional)\",\"tombolKonsultasiTeks\":\"Konsultasi Gratis\",\"waPesanKonsultasi\":\"Saya ingin berkonsultasi tentang program belajar. Boleh dibantu informasi jenjang, jadwal, dan biayanya?\",\"galeriJudul\":\"Suasana belajar di {brand}\",\"galeriHint\":\"Geser atau klik foto untuk memperbesar\",\"ratingTeks\":\"4.9/5 rating siswa\",\"kataPenghubung\":\"Learn with the Best Tutors.\\n\\nBoost Your Grades, Build Your Confidence.\\n\\nwith EduA Indonesia\"}','2026-12-24 14:07:18'),('keunggulan','{\"judul\":\"Lengkap untuk\",\"judulAksen\":\"Semua Kebutuhan\",\"deskripsi\":\"Dari pendampingan PR hingga persiapan UTBK dan keterampilan kerja, semua jenjang tersedia dengan tutor yang tepat.\",\"bento1\":{\"badge\":\"Kurikulum terpetakan\",\"judul\":\"Satu sistem untuk enam jenjang\",\"deskripsi\":\"Materi, target nilai, dan evaluasi setiap jenjang tersusun dalam satu peta belajar — dari Calistung sampai persiapan CPNS.\",\"labelKiri\":[\"SD\",\"SMP\",\"SMA\"],\"labelKanan\":[\"UTBK\",\"KULIAH\",\"UMUM\"],\"labelTengah\":\"EduA\",\"labelTengahSub\":\"SISTEM BELAJAR\"},\"bento2\":{\"badge\":\"Jadwal mingguan\",\"judul\":\"Slot yang menyesuaikan\",\"status\":\"Tersedia\",\"hari\":[\"Sen\",\"Sel\",\"Rab\",\"Kam\",\"Jum\"],\"jam\":[\"13.00\",\"14.30\",\"16.00\",\"18.30\"],\"chipLabels\":[\"Preschool\",\"SD\",\"SMP\",\"SMA\",\"Umum\"],\"footerKiri\":\"Sesi Harian · 13.00 · 14.30 · 16.00 · 18.30 WIB\",\"footerKanan\":\"Privat · Grup · Online\"},\"bento3\":{\"badge\":\"Katalog program\",\"judul\":\"Temukan kelas yang paling pas\",\"filterItems\":[{\"label\":\"Semua\",\"value\":\"semua\"},{\"label\":\"SD\",\"value\":\"sd\"},{\"label\":\"SMP\",\"value\":\"smp\"},{\"label\":\"SMA\",\"value\":\"sma\"},{\"label\":\"Kuliah\",\"value\":\"kuliah\"},{\"label\":\"Umum\",\"value\":\"umum\"}],\"sortLabel\":\"Jenjang\",\"countLabel\":\"program\",\"kolom\":[\"Program\",\"Jenjang\",\"Format\"],\"rows\":[{\"judul\":\"Bimbel SD & MI\",\"deskripsi\":\"Pendampingan PR, Calistung, Matematika, IPA, dan Bahasa Inggris dengan metode bermain sambil belajar.\",\"ikon\":\"bookOpen\",\"warna\":\"#e31e24\",\"jenjang\":\"SD\",\"filter\":\"sd\",\"format\":\"Privat · Grup\"},{\"judul\":\"Bimbel SMP & MTs\",\"deskripsi\":\"Penguatan konsep mata pelajaran inti, persiapan ulangan harian, PTS/PAS, dan bimbingan masuk SMA favorit.\",\"ikon\":\"graduationCap\",\"warna\":\"#2f6bff\",\"jenjang\":\"SMP\",\"filter\":\"smp\",\"format\":\"Privat · Grup\"},{\"judul\":\"Bimbel SMA, SMK & UTBK\",\"deskripsi\":\"Pendalaman Matematika, Fisika, Kimia, Ekonomi, Bahasa Inggris, plus tryout dan strategi lolos PTN.\",\"ikon\":\"award\",\"warna\":\"#1d4ed8\",\"jenjang\":\"SMA\",\"filter\":\"sma\",\"format\":\"Privat · Grup · Online\"},{\"judul\":\"Bimbingan Mahasiswa\",\"deskripsi\":\"Pendampingan mata kuliah jurusan, statistik, kalkulus, persiapan TOEFL/IELTS, hingga konsultasi tugas akhir.\",\"ikon\":\"sparkles\",\"warna\":\"#059669\",\"jenjang\":\"Kuliah\",\"filter\":\"kuliah\",\"format\":\"Privat · Online\"},{\"judul\":\"Kelas Umum & Pegawai\",\"deskripsi\":\"Bahasa Inggris kerja, Excel & perkantoran, serta persiapan tes CPNS/BUMN untuk karyawan dan masyarakat umum.\",\"ikon\":\"users\",\"warna\":\"#142d88\",\"jenjang\":\"Umum\",\"filter\":\"umum\",\"format\":\"Grup · Online\"}],\"catatanJudul\":\"Privat & online fleksibel.\",\"catatanIsi\":\"Belajar 1-on-1 di rumah, kelompok kecil di cabang, atau kelas online interaktif sesuai jadwalmu.\",\"tanyaJadwalTeks\":\"Tanya jadwal\",\"tanyaJadwalWaMessage\":\"Halo EduA Indonesia, saya ingin menanyakan jadwal dan format kelas yang tersedia.\"},\"bentoGrid\":{\"card1Judul\":\"Belajar bersama, langsung\",\"card1Deskripsi\":\"Tutor dan siswa berdiskusi dalam satu sesi interaktif, lengkap dengan pantauan progres untuk orang tua.\",\"card1Avatars\":[{\"src\":\"/images/hero-bimbel.jpg\",\"online\":true},{\"src\":\"/images/program-sd-smp.jpg\",\"online\":false},{\"src\":\"/images/program-sma-utbk.jpg\",\"online\":true},{\"src\":\"/images/program-mahasiswa-umum.jpg\",\"online\":false},{\"src\":\"/images/program-sd-smp.jpg\",\"online\":false},{\"src\":\"/images/hero-bimbel.jpg\",\"online\":true}],\"card2Judul\":\"Dashboard Pribadi Tiap Siswa\",\"card2Deskripsi\":\"Setiap siswa punya akun & dashboard masing-masing untuk cek jadwal kelas (13.00–18.30), kehadiran, laporan belajar, dan tagihan.\",\"card2AppTitle\":\"Portal Siswa EduA\",\"card2SearchPlaceholder\":\"Cari jadwal atau materi\",\"card2ActivityTitle\":\"Jadwal & Aktivitas\",\"card2SortLabel\":\"Desember 2026\",\"card2Classes\":[{\"name\":\"English for Children\",\"repo\":\"· Reguler\",\"status\":\"Hari ini · 14.30 WIB · Ruang 1 EduA\",\"active\":true},{\"name\":\"Matematika SD & SMP\",\"repo\":\"· Private\",\"status\":\"Kamis · 16.00 WIB · Kak Raka\",\"active\":false},{\"name\":\"Laporan Belajar\",\"repo\":\"· Mingguan\",\"status\":\"Hadir 6/8 sesi · Siap Mid Test\",\"active\":false}],\"card3Judul\":\"Tanya materi, langsung paham\",\"card3Deskripsi\":\"Diskusikan PR, materi sekolah, atau latihan percakapan dengan tutor ramah EduA. Penjelasan runtut dan mudah diikuti.\",\"card3StudentBadge\":\"SISWA\",\"card3StudentPrompt\":\"Miss, boleh bantu jelaskan materi Grammar & Conversation untuk latihan besok?\",\"card3TutorReply\":\"Tentu! Kita bahas contoh percakapannya langkah demi langkah di kelas jam 14.30 ya.\",\"card4Judul\":\"Jadwal fleksibel & teratur\",\"card4Deskripsi\":\"Pilih jam kelas reguler (13.00, 14.30, 16.00, 18.30) atau bebas request jam belajar untuk private class.\",\"card4MonthLabel\":\"Desember 2026\",\"card4WeekBadge\":\"Sesi Harian\",\"card4Days\":[{\"label\":\"Sen\",\"num\":\"21\",\"active\":false},{\"label\":\"Sel\",\"num\":\"22\",\"active\":false},{\"label\":\"Rab\",\"num\":\"23\",\"active\":false},{\"label\":\"Kam\",\"num\":\"24\",\"active\":true},{\"label\":\"Jum\",\"num\":\"25\",\"active\":false}],\"card4Hours\":[\"13.00\",\"14.30\",\"16.00\",\"18.30\"],\"card4Events\":[{\"title\":\"General English\",\"col\":2,\"row\":1,\"rowSpan\":1,\"variant\":\"primary\",\"avatars\":[\"/images/hero-bimbel.jpg\",\"/images/program-sd-smp.jpg\"]},{\"title\":\"English Children\",\"col\":5,\"row\":1,\"rowSpan\":1,\"variant\":\"light\",\"avatars\":[\"/images/program-sma-utbk.jpg\"]},{\"title\":\"Matematika SD\",\"col\":3,\"row\":2,\"rowSpan\":2,\"variant\":\"dark\",\"avatars\":[\"/images/program-mahasiswa-umum.jpg\",\"/images/hero-bimbel.jpg\"]},{\"title\":\"English Teens\",\"col\":4,\"row\":3,\"rowSpan\":1,\"variant\":\"soft\",\"avatars\":[\"/images/program-sd-smp.jpg\"]},{\"title\":\"Conversation\",\"col\":2,\"row\":4,\"rowSpan\":1,\"variant\":\"faded\",\"avatars\":[]},{\"title\":\"Persiapan TKA\",\"col\":6,\"row\":4,\"rowSpan\":1,\"variant\":\"faded\",\"avatars\":[]}]}}','2026-12-24 14:12:20'),('kontak','{\"eyebrow\":\"PENDAFTARAN & KONTAK\",\"judul\":\"Konsultasi Program & Jadwal Belajar\",\"subjudul\":\"Tanyakan biaya, pilihan tutor, atau jadwal kelas untuk jenjang SD, SMP, SMA, Mahasiswa, maupun Umum & Pegawai. Tim EduA siap membantu.\",\"alamat\":\"Edu A English Course, Komplek Masjid Al Huda, Jl. Almunawaroh Gg. Suroyudho, RT.03/RW.02, Kutabanjarnegara, Banjarnegara, Central Java 53415\",\"email\":\"owner@edua.id\",\"telepon\":\"+62 877-0525-8885\",\"whatsapp\":\"6287705258885\",\"jamOperasional\":\"Senin - Sabtu · Kelas 13.00, 14.30, 16.00, 18.30 WIB\",\"instagram\":\"https://www.instagram.com/edu_a_indonesia/\",\"facebook\":\"https://facebook.com\",\"youtube\":\"https://youtube.com\",\"linkedin\":\"https://linkedin.com\",\"langkahList\":[{\"judul\":\"Pilih jenjang\",\"deskripsi\":\"Tentukan jenjang atau kebutuhan belajarmu, dari SD hingga umum & pegawai.\"},{\"judul\":\"Daftar Online atau Chat WA\",\"deskripsi\":\"Isi form pendaftaran online atau konsultasi dengan tim EduA untuk pilih tutor terbaik.\"},{\"judul\":\"Atur jadwal & mulai belajar\",\"deskripsi\":\"Pantau jadwal, tagihan, dan progres belajar langsung dari Portal Siswa.\"}],\"labelAlamat\":\"Alamat\",\"labelTelepon\":\"Telepon\",\"labelEmail\":\"Email\",\"labelJam\":\"Jam Operasional\",\"formJudul\":\"Konsultasi Gratis via WhatsApp\",\"formSubjudul\":\"Isi formulir ini untuk membuka WhatsApp dengan pesan konsultasi yang sudah terisi otomatis.\",\"formNamaLabel\":\"Nama lengkap *\",\"formNamaPlaceholder\":\"Nama lengkap\",\"formEmailLabel\":\"Email *\",\"formEmailPlaceholder\":\"email@contoh.com\",\"formTeleponLabel\":\"No. WhatsApp\",\"formTeleponPlaceholder\":\"0812-xxxx-xxxx\",\"formSubjekLabel\":\"Jenjang / Topik\",\"formSubjekOptions\":[\"Konsultasi Program & Free Screening\",\"General English\",\"English for Specific Purpose\",\"English for Teenagers\",\"English for Children\",\"Matematika SD & SMP\",\"Persiapan TKA SD & SMP\"],\"formPesanLabel\":\"Pesan *\",\"formPesanPlaceholder\":\"Tulis kebutuhan belajar atau jadwal yang diinginkan...\",\"formTombolTeks\":\"Kirim via WhatsApp\",\"formWaPrefix\":\"Halo EduA Indonesia, saya ingin berkonsultasi.\",\"formFeedback\":\"Pesan sudah tersimpan dan disiapkan di WhatsApp. Silakan lanjutkan pengiriman di sana agar tim EduA segera merespons.\",\"formError\":\"Gagal menyimpan pesan. Silakan coba lagi atau hubungi kami langsung via WhatsApp.\",\"asideJudul\":\"Butuh respon lebih cepat?\",\"asideSubjudul\":\"Chat langsung admin via WhatsApp\",\"asideWaTeks\":\"Chat WhatsApp\",\"asideWaPesan\":\"Halo EduA Indonesia, saya ingin berkonsultasi mengenai program belajar.\",\"asideEmailTeks\":\"Email\",\"asideEmailSubject\":\"Konsultasi Program EduA\",\"asideEmailBody\":\"Halo EduA Indonesia, saya ingin bertanya tentang program belajar.\"}','2026-12-24 12:21:22'),('logo_klien','{\"judulPrefix\":\"Dipercaya talenta dari\",\"judulHighlight\":\"+5.000\",\"judulSuffix\":\"alumni yang kini berkarier di\",\"catatan\":\"\",\"items\":[]}','2026-12-24 14:02:44'),('program','{\"judul\":\"Program Kelas Resmi\",\"judulAksen\":\"Edu A English Course Indonesia\",\"konsultasiTeks\":\"Free Screening & Konsultasi\",\"konsultasiWaMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar Free Screening Class / konsultasi program belajar.\",\"items\":[{\"id\":\"general-english\",\"label\":\"General English\",\"gambarUrl\":\"/images/program-mahasiswa-umum.jpg\",\"gambarAlt\":\"Kelas General English di Edu A Indonesia\",\"levelNote\":\"Remaja, Dewasa & Umum · CEFR Cambridge\",\"tags\":[\"CEFR Cambridge\",\"Conversation\",\"Audio & Video\",\"Free Screening\"],\"ctaLabel\":\"Daftar General English\",\"waMessage\":\"Halo Edu A Indonesia, saya tertarik program General English. Boleh info jadwal pukul 13.00 / 14.30 / 16.00 / 18.30?\",\"cards\":[{\"badge\":\"Kurikulum\",\"judul\":\"Materi CEFR Cambridge English\",\"deskripsi\":\"Menggunakan standar CEFR Cambridge English untuk remaja dan dewasa agar kemampuan terukur secara internasional.\",\"footerIcon\":\"bookOpen\",\"footerTeks\":\"CEFR Cambridge · Teens & Adults\"},{\"badge\":\"Metode\",\"judul\":\"Fokus percakapan (Conversation)\",\"deskripsi\":\"Kelas secara umum berfokus pada praktik percakapan aktif agar siswa percaya diri berbicara bahasa Inggris.\",\"footerIcon\":\"sparkles\",\"footerTeks\":\"Speaking & Listening · Aktif\"},{\"badge\":\"Fasilitas\",\"judul\":\"Audio & Video lengkap di kelas\",\"deskripsi\":\"Setiap kelas dilengkapi fasilitas audio dan video untuk melatih listening, pronunciation, dan pemahaman konteks.\",\"footerIcon\":\"laptop\",\"footerTeks\":\"Multimedia interaktif · Certified Tutor\"},{\"badge\":\"Fleksibel\",\"judul\":\"Free Screening & Request Jam\",\"deskripsi\":\"Gratis screening class/pre-test dan konsultasi. Khusus private class bebas request jam belajar & fokus materi.\",\"footerIcon\":\"calendar\",\"footerTeks\":\"Sesi 13.00 · 14.30 · 16.00 · 18.30\"}]},{\"id\":\"esp\",\"label\":\"English for Specific Purpose\",\"gambarUrl\":\"/images/program-mahasiswa-umum.jpg\",\"gambarAlt\":\"Kelas English for Specific Purpose Edu A\",\"levelNote\":\"Mahasiswa, Karyawan & Profesional\",\"tags\":[\"CEFR Cambridge\",\"Private / Reguler\",\"Fokus Materi\",\"Conversation\"],\"ctaLabel\":\"Daftar ESP\",\"waMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar English for Specific Purpose (ESP).\",\"cards\":[{\"badge\":\"Custom\",\"judul\":\"Bebas request fokus materi\",\"deskripsi\":\"Khusus private class, peserta bebas request jam belajar dan fokus materi sesuai bidang kerja atau studi.\",\"footerIcon\":\"target\",\"footerTeks\":\"Kurikulum disesuaikan · Private Class\"},{\"badge\":\"Tutor\",\"judul\":\"Certified Tutor & Capable\",\"deskripsi\":\"Dibimbing langsung oleh tutor tersertifikasi dan kompeten di bidangnya untuk hasil belajar yang terarah.\",\"footerIcon\":\"award\",\"footerTeks\":\"Certified Tutor · Pendampingan intensif\"},{\"badge\":\"Praktik\",\"judul\":\"Fokus komunikasi profesional\",\"deskripsi\":\"Latihan presentasi, korespondensi, dan percakapan kerja didukung fasilitas audio dan video lengkap.\",\"footerIcon\":\"laptop\",\"footerTeks\":\"Audio & Video kelas · Praktik nyata\"},{\"badge\":\"Screening\",\"judul\":\"Free Screening Class & Konsultasi\",\"deskripsi\":\"Mulai dengan pre-test gratis untuk memetakan level CEFR Cambridge Anda sebelum menentukan target belajar.\",\"footerIcon\":\"compass\",\"footerTeks\":\"Pre-test gratis · Jadwal fleksibel\"}]},{\"id\":\"english-teenagers\",\"label\":\"English for Teenagers\",\"gambarUrl\":\"/images/program-sma-utbk.jpg\",\"gambarAlt\":\"Kelas English for Teenagers SMP & SMA\",\"levelNote\":\"Siswa SMP & SMA · CEFR Cambridge\",\"tags\":[\"CEFR Cambridge\",\"Mid & Final Test\",\"Conversation\",\"Audio & Video\"],\"ctaLabel\":\"Daftar English for Teenagers\",\"waMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar program English for Teenagers.\",\"cards\":[{\"badge\":\"Kurikulum\",\"judul\":\"CEFR Cambridge English for Teens\",\"deskripsi\":\"Materi terstruktur menggunakan Cambridge English level Teens untuk membangun grammar, vocabulary, dan fluency.\",\"footerIcon\":\"bookOpen\",\"footerTeks\":\"Standar CEFR · SMP & SMA\"},{\"badge\":\"Sekolah\",\"judul\":\"Persiapan Mid Test & Final Test\",\"deskripsi\":\"Siswa dibantu memahami materi sekolah secara tuntas sebagai persiapan menghadapi UTS/UAS dan ujian.\",\"footerIcon\":\"target\",\"footerTeks\":\"Pendampingan sekolah · Nilai meningkat\"},{\"badge\":\"Speaking\",\"judul\":\"Fokus percakapan & multimedia\",\"deskripsi\":\"Latihan conversation interaktif di kelas dengan fasilitas audio dan video lengkap bersama Certified Tutor.\",\"footerIcon\":\"sparkles\",\"footerTeks\":\"Audio & Video · Percaya diri\"},{\"badge\":\"Konsultasi\",\"judul\":\"Free Screening & Pilihan Jam\",\"deskripsi\":\"Tersedia Free Screening Class/pre-test dan jadwal reguler 13.00, 14.30, 16.00, 18.30 (atau request jam private).\",\"footerIcon\":\"calendar\",\"footerTeks\":\"Reguler & Private · Jadwal nyaman\"}]},{\"id\":\"english-children\",\"label\":\"English for Children\",\"gambarUrl\":\"/images/program-sd-smp.jpg\",\"gambarAlt\":\"Kelas English for Children Preschool & SD\",\"levelNote\":\"Preschool & SD · Cambridge & Pearson\",\"tags\":[\"Kindergarten Cambridge\",\"Kids Corner Pearson\",\"Audio & Video\",\"Conversation\"],\"ctaLabel\":\"Daftar English for Children\",\"waMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar program English for Children.\",\"cards\":[{\"badge\":\"Preschool\",\"judul\":\"Kindergarten Cambridge\",\"deskripsi\":\"Untuk usia preschool menggunakan materi Kindergarten Cambridge yang menyenangkan dan ramah anak.\",\"footerIcon\":\"sparkles\",\"footerTeks\":\"Preschool · Cambridge Curriculum\"},{\"badge\":\"Children\",\"judul\":\"Kids Corner Pearson Australia\",\"deskripsi\":\"Untuk siswa SD menggunakan materi Kids Corner produksi Pearson Australia yang kaya aktivitas visual & audio.\",\"footerIcon\":\"bookOpen\",\"footerTeks\":\"Pearson Australia · Siswa SD\"},{\"badge\":\"Kelas\",\"judul\":\"Audio & Video + Fokus Percakapan\",\"deskripsi\":\"Anak belajar kosakata dan percakapan sehari-hari dengan dukungan perangkat audio dan video di setiap kelas.\",\"footerIcon\":\"users\",\"footerTeks\":\"Interaktif · Certified Tutor\"},{\"badge\":\"Sekolah\",\"judul\":\"Bantu PR, Mid & Final Test\",\"deskripsi\":\"Mendampingi pemahaman materi sekolah serta Free Screening Class dan konsultasi gratis bagi orang tua.\",\"footerIcon\":\"target\",\"footerTeks\":\"Pre-test gratis · Jadwal 13.00–18.30\"}]},{\"id\":\"matematika-sd-smp\",\"label\":\"Matematika SD & SMP\",\"gambarUrl\":\"/images/program-sd-smp.jpg\",\"gambarAlt\":\"Kelas Matematika SD dan SMP Edu A\",\"levelNote\":\"Siswa SD & SMP · Reguler & Private\",\"tags\":[\"Matematika SD & SMP\",\"Mid & Final Test\",\"Free Screening\",\"Private / Reguler\"],\"ctaLabel\":\"Daftar Matematika SD & SMP\",\"waMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar program Matematika SD & SMP.\",\"cards\":[{\"badge\":\"Konsep\",\"judul\":\"Materi Matematika Reguler & Privat\",\"deskripsi\":\"Untuk materi matematika reguler: sesuai materi sekolah; untuk privat: sesuai request fokus materi & kebutuhan siswa.\",\"footerIcon\":\"bookOpen\",\"footerTeks\":\"SD & SMP · Reguler & Private\"},{\"badge\":\"Ujian Sekolah\",\"judul\":\"Persiapan Mid Test & Final Test\",\"deskripsi\":\"Pendampingan intensif materi sekolah dan latihan soal agar siap menghadapi ulangan harian, PTS, dan PAS.\",\"footerIcon\":\"target\",\"footerTeks\":\"Siap Mid & Final Test · Evaluasi rutin\"},{\"badge\":\"Tutor\",\"judul\":\"Certified Tutor & Capable\",\"deskripsi\":\"Dibimbing tutor berpengalaman yang sabar menjelaskan langkah penyelesaian soal sampai siswa benar-benar paham.\",\"footerIcon\":\"award\",\"footerTeks\":\"Tutor terseleksi · Kelas nyaman\"},{\"badge\":\"Fleksibel\",\"judul\":\"Reguler atau Private Request Jam\",\"deskripsi\":\"Pilih kelas reguler (13.00, 14.30, 16.00, 18.30) atau private class dengan bebas request jam & fokus materi.\",\"footerIcon\":\"calendar\",\"footerTeks\":\"Free Screening Class · Konsultasi\"}]},{\"id\":\"persiapan-tka\",\"label\":\"Persiapan TKA SD & SMP\",\"gambarUrl\":\"/images/program-sma-utbk.jpg\",\"gambarAlt\":\"Kelas Persiapan TKA SD dan SMP Edu A\",\"levelNote\":\"Siswa SD & SMP · Intensif TKA\",\"tags\":[\"Persiapan TKA\",\"Drill Soal\",\"Mid & Final Test\",\"Free Screening\"],\"ctaLabel\":\"Daftar Persiapan TKA\",\"waMessage\":\"Halo Edu A Indonesia, saya ingin mendaftar program Persiapan TKA SD & SMP.\",\"cards\":[{\"badge\":\"Intensif\",\"judul\":\"Pemetaan materi & drill soal TKA\",\"deskripsi\":\"Latihan terarah soal-soal Tes Kemampuan Akademik (TKA) SD & SMP lengkap dengan pembahasan strategi cepat.\",\"footerIcon\":\"target\",\"footerTeks\":\"Fokus TKA · SD & SMP\"},{\"badge\":\"Screening\",\"judul\":\"Free Screening Class / Pre-Test\",\"deskripsi\":\"Evaluasi kemampuan awal siswa secara gratis untuk menentukan strategi belajar dan target nilai optimal.\",\"footerIcon\":\"compass\",\"footerTeks\":\"Gratis pre-test & konsultasi\"},{\"badge\":\"Tutor\",\"judul\":\"Certified Tutor & Fasilitas Lengkap\",\"deskripsi\":\"Didukung tutor kompeten di bidangnya serta ruang kelas berfasilitas audio dan video untuk pembelajaran optimal.\",\"footerIcon\":\"award\",\"footerTeks\":\"Certified Tutor · Audio & Video\"},{\"badge\":\"Jadwal\",\"judul\":\"Pilihan jam reguler & private\",\"deskripsi\":\"Tersedia sesi 13.00, 14.30, 16.00, dan 18.30, serta opsi private class untuk request jam belajar dan fokus materi.\",\"footerIcon\":\"clock\",\"footerTeks\":\"Reguler & Private · Siap ujian\"}]}]}','2026-12-24 12:21:22'),('statistik','{\"items\":[{\"angka\":\"5.000+\",\"label\":\"Siswa & Alumni\"},{\"angka\":\"180+\",\"label\":\"Tutor Aktif\"},{\"angka\":\"95%\",\"label\":\"Siswa Naik Nilai\"},{\"angka\":\"45+\",\"label\":\"Area & Cabang\"}]}','2026-12-13 09:41:28'),('tema','{\"primaryColor\":\"#142d88\",\"primaryDark\":\"#0f2167\",\"accentColor\":\"#e31e24\",\"btnStart\":\"#142d88\",\"btnEnd\":\"#1e40af\",\"btnText\":\"#ffffff\",\"waveLeft\":\"#dbeafe\",\"waveRight\":\"#fee2e2\"}','2026-12-24 14:03:09'),('tentang','{\"eyebrow\":\"TENTANG EDUA INDONESIA\",\"judul\":\"Teman Belajar Terpercaya dari SD hingga Dunia Kerja\",\"deskripsi\":\"EduA Indonesia adalah lembaga bimbingan belajar yang menghadirkan tutor-tutor berpengalaman, komunikatif, dan sabar untuk mendampingi setiap proses belajar siswa. Mulai dari pendampingan PR harian SD & SMP, persiapan ujian dan UTBK/SNBT SMA, hingga bimbingan mata kuliah mahasiswa dan kelas keterampilan untuk umum maupun pegawai.\",\"paragraf2\":\"Kami percaya setiap peserta belajar punya gaya dan ritme masing-masing. Karena itu, kelas dirancang fleksibel — tersedia pilihan privat 1-on-1, kelompok kecil, tatap muka di cabang maupun rumah, serta kelas online interaktif.\",\"gambarUrl\":\"/images/program-sma-utbk.jpg\",\"avatarUrls\":[\"/images/program-sma-utbk.jpg\",\"/images/program-mahasiswa-umum.jpg\",\"/images/hero-bimbel.jpg\"],\"orbitLabel\":\"Orbit Belajar EduA\",\"ratingTeks\":\"4.9/5 Rating\",\"poinKeunggulan\":[\"Tersedia untuk SD, SMP, SMA, Mahasiswa & Umum/Pegawai\",\"Tutor terseleksi, ramah, dan menguasai materi\",\"Laporan perkembangan belajar rutin untuk orang tua\",\"Jadwal belajar fleksibel bisa request jam & hari\"]}','2026-12-24 14:01:24'),('tombol','{\"navTeks\":\"Daftar Sekarang\",\"navLink\":\"/daftar\",\"navBg\":\"#122b87\",\"navText\":\"#ffffff\",\"ctaUtamaTeks\":\"Daftar Kelas Trial\",\"ctaUtamaLink\":\"/daftar\",\"ctaUtamaTampil\":true,\"ctaSekunderTeks\":\"Lihat Program\",\"ctaSekunderLink\":\"#program\",\"ctaSekunderTampil\":true,\"ctaSekunderBg\":\"#ffffff\",\"ctaSekunderText\":\"#0f172a\",\"ctaSekunderBorder\":\"#e2e8f0\"}','2026-12-24 14:03:39'),('tutor_ulasan','{\"sumberDataTutor\":\"lokal\",\"sumberDataUlasan\":\"management\",\"tutorEyebrow\":\"Tim Pengajar\",\"tutorJudul\":\"Tutor Berpengalaman &\",\"tutorJudulAksen\":\"Tersertifikasi\",\"tutorDeskripsi\":\"Daftar pengajar aktif EduA yang siap mendampingi proses belajarmu dengan sabar dan terstruktur.\",\"tutorTombolTeks\":\"Portal & Jadwal Tutor\",\"tutorTombolLink\":\"/login\",\"tutorKosongTeks\":\"Daftar tutor akan tampil otomatis saat terhubung ke EduA Management.\",\"sesiLabel\":\"sesi mengajar\",\"ulasanEyebrow\":\"Ulasan Siswa\",\"ulasanJudul\":\"Apa Kata\",\"ulasanJudulAksen\":\"Siswa EduA\",\"ulasanDeskripsi\":\"Penilaian dan pengalaman belajar langsung dari siswa aktif EduA Indonesia.\",\"ulasanKosongTeks\":\"Belum ada ulasan siswa yang dipublikasikan. Siswa aktif dapat memberikan bintang & ulasan langsung dari Portal Siswa.\",\"ratingSuffix\":\"/ 5.0 · {total} Ulasan\",\"tutorLabelPrefix\":\"Tutor:\"}','2026-12-24 14:01:24'),('umum','{\"namaBrand\":\"EduA Indonesia\",\"tagline\":\"Bimbingan Belajar SD, SMP, SMA, Mahasiswa & Umum\",\"logoUrl\":\"\",\"faviconUrl\":\"\",\"skipLinkTeks\":\"Lewati ke konten utama\"}','2026-12-24 14:01:24'),('visi_misi','{\"eyebrow\":\"VISI & MISI\",\"judulSection\":\"Komitmen Kami untuk Masa Depan Pelajar Indonesia\",\"visiJudul\":\"Visi Kami\",\"visiIsi\":\"Menjadi bimbingan belajar pilihan utama keluarga dan profesional Indonesia yang mencetak generasi cerdas, percaya diri, dan siap menghadapi tantangan akademik maupun karier.\",\"visiBadge\":\"Arah & Tujuan\",\"visiPenutup\":\"EduA Indonesia\",\"misiJudul\":\"Misi Kami\",\"misiBadge\":\"Langkah Nyata\",\"misiList\":[\"Menghadirkan tutor berkualitas yang mengajar dengan sabar, menyenangkan, dan mudah dipahami.\",\"Menyediakan program belajar terstruktur untuk jenjang SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai.\",\"Memberikan fleksibilitas waktu, tempat, dan metode belajar sesuai kebutuhan setiap peserta.\",\"Mendampingi peningkatan nilai rapor, kelulusan ujian, UTBK/SNBT, dan kompetensi kerja secara nyata.\"]}','2026-12-24 14:01:24');
/*!40000 ALTER TABLE `pengaturan_situs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna_admin`
--

DROP TABLE IF EXISTS `pengguna_admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengguna_admin` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_lengkap` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `peran` enum('admin') NOT NULL DEFAULT 'admin',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna_admin`
--

LOCK TABLES `pengguna_admin` WRITE;
/*!40000 ALTER TABLE `pengguna_admin` DISABLE KEYS */;
INSERT INTO `pengguna_admin` VALUES (1,'Owner EduA Indonesia','owner@edua.id','$2b$10$N9sDJoxIVbeKx4my9i3kXegiUhCVrWdkjjRA/kz.qlLmNRPcGq9Ie','admin','2026-12-13 09:41:28','2026-12-13 09:41:28');
/*!40000 ALTER TABLE `pengguna_admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pesan_kontak`
--

DROP TABLE IF EXISTS `pesan_kontak`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pesan_kontak` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `telepon` varchar(40) DEFAULT '',
  `subjek` varchar(180) DEFAULT '',
  `pesan` text NOT NULL,
  `sudah_dibaca` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pesan_kontak`
--

LOCK TABLES `pesan_kontak` WRITE;
/*!40000 ALTER TABLE `pesan_kontak` DISABLE KEYS */;
/*!40000 ALTER TABLE `pesan_kontak` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tagihan_siswa`
--

DROP TABLE IF EXISTS `tagihan_siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tagihan_siswa` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `siswa_id` int(10) unsigned NOT NULL,
  `judul_tagihan` varchar(150) NOT NULL,
  `periode` varchar(60) NOT NULL,
  `nominal` int(10) unsigned NOT NULL,
  `status` enum('belum_bayar','menunggu_verifikasi','lunas') NOT NULL DEFAULT 'belum_bayar',
  `bukti_url` varchar(255) DEFAULT '',
  `jatuh_tempo` date DEFAULT NULL,
  `dibayar_pada` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_tagihan_siswa` (`siswa_id`),
  CONSTRAINT `fk_tagihan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `akun_siswa` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tagihan_siswa`
--

LOCK TABLES `tagihan_siswa` WRITE;
/*!40000 ALTER TABLE `tagihan_siswa` DISABLE KEYS */;
INSERT INTO `tagihan_siswa` VALUES (1,1,'SPP Paket SMA & UTBK','November 2026',650000,'lunas','','2026-11-10','2026-11-05 14:20:00','2026-12-13 09:41:28'),(2,1,'SPP Paket SMA & UTBK','Desember 2026',650000,'lunas','','2026-12-20','2026-12-14 21:03:31','2026-12-13 09:41:28');
/*!40000 ALTER TABLE `tagihan_siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transaksi_sandbox`
--

DROP TABLE IF EXISTS `transaksi_sandbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `transaksi_sandbox` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` varchar(80) NOT NULL,
  `bill_id` int(11) DEFAULT NULL,
  `cabang_id` int(11) DEFAULT NULL,
  `nama_pembayar` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telepon` varchar(40) DEFAULT NULL,
  `nama_paket` varchar(150) DEFAULT NULL,
  `nominal` decimal(15,2) NOT NULL DEFAULT 0.00,
  `metode_pembayaran` varchar(50) DEFAULT NULL,
  `url_bukti` varchar(255) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'paid',
  `provider` varchar(40) NOT NULL DEFAULT 'sandbox',
  `paid_at` datetime DEFAULT NULL,
  `synced_to_management` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transaksi_sandbox`
--

LOCK TABLES `transaksi_sandbox` WRITE;
/*!40000 ALTER TABLE `transaksi_sandbox` DISABLE KEYS */;
INSERT INTO `transaksi_sandbox` VALUES (1,'EDUA-SBX-1797508073311-9497',NULL,1,'maman','aman@gmail.com','087454636','Teens Grammar 8 Sesi',1050000.00,'qris_dinamis',NULL,'paid','sandbox','2026-12-17 18:47:53',1,'2026-12-17 11:47:53'),(2,'EDUA-SBX-1797508279901-4192',NULL,1,'kimi','asghfa@gmail.com','843643623643','TOEFL ITP 12 Sesi',2400000.00,'qris_dinamis',NULL,'paid','sandbox','2026-12-17 18:51:19',1,'2026-12-17 11:51:19'),(3,'EDUA-SBX-1797508483927-8728',NULL,1,'zani','nowoabi100@gmail.com','087756743','IELTS Intensive 16 Sesi',3600000.00,'qris_dinamis',NULL,'paid','sandbox','2026-12-17 18:54:43',1,'2026-12-17 11:54:43'),(4,'EDUA-SBX-1798122517800-7790',NULL,NULL,'alma',NULL,'085876569441','INV-WEB-823338-92 (Jatuh tempo 31/12/2026) [Transfer BRI]',1200000.00,'transfer_manual','http://localhost:5005/static/uploads/dashboard-admin-1798122517778-119773.png','paid','sandbox','2026-12-24 21:28:37',1,'2026-12-24 14:28:37'),(5,'EDUA-SBX-1798122606349-2660',NULL,NULL,'alma',NULL,'085876569441','INV-WEB-823338-92 (Jatuh tempo 31/12/2026) [Transfer BRI]',1200000.00,'transfer_manual','http://localhost:5005/static/uploads/screenshot-1-1798122606344-419552.png','paid','sandbox','2026-12-24 21:30:06',1,'2026-12-24 14:30:06');
/*!40000 ALTER TABLE `transaksi_sandbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tutor_foto`
--

DROP TABLE IF EXISTS `tutor_foto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tutor_foto` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nip` varchar(30) NOT NULL,
  `foto_url` varchar(500) NOT NULL,
  `nama_file` varchar(255) DEFAULT NULL,
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tutor_foto_nip` (`nip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tutor_foto`
--

LOCK TABLES `tutor_foto` WRITE;
/*!40000 ALTER TABLE `tutor_foto` DISABLE KEYS */;
/*!40000 ALTER TABLE `tutor_foto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tutor_publik`
--

DROP TABLE IF EXISTS `tutor_publik`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tutor_publik` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nip` varchar(30) NOT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `status_kepegawaian` enum('tetap','kontrak','tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
  `cabang_nama` varchar(120) DEFAULT NULL,
  `total_mengajar` int(10) unsigned NOT NULL DEFAULT 0,
  `foto_url` varchar(500) DEFAULT NULL,
  `urutan` int(11) NOT NULL DEFAULT 0,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tutor_publik_nip` (`nip`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tutor_publik`
--

LOCK TABLES `tutor_publik` WRITE;
/*!40000 ALTER TABLE `tutor_publik` DISABLE KEYS */;
INSERT INTO `tutor_publik` VALUES (1,'TUT-BDG-001','Kak Raka Pratama','tetap','EduA Bandung Pusat',124,'/images/hero-bimbel.jpg',1,1,'2026-12-24 08:59:19'),(2,'TUT-BDG-002','Kak Sinta Dewi','tetap','EduA Bandung Pusat',98,'/images/program-sd-smp.jpg',2,1,'2026-12-24 08:59:19'),(3,'TUT-BDG-003','Kak Alya Rahmawati','tetap','EduA Bandung Pusat',112,'/images/program-sma-utbk.jpg',3,1,'2026-12-24 08:59:19'),(4,'TUT-CMH-001','Kak Dimas Wijaya','kontrak','EduA Cabang Cimahi',76,'/images/program-mahasiswa-umum.jpg',4,1,'2026-12-24 08:59:19'),(5,'TUT-CMH-002','Kak Tania Saputri','tetap','EduA Cabang Cimahi',89,'/images/hero-bimbel.jpg',5,1,'2026-12-24 08:59:19'),(6,'TUT-DPK-001','Kak Fajar Nugroho','tidak_tetap','EduA Cabang Depok',54,'/images/program-sd-smp.jpg',6,1,'2026-12-24 08:59:19'),(7,'TUT-BDG-004','Kak Nabila Putri','kontrak','EduA Bandung Pusat',67,'/images/program-sma-utbk.jpg',7,1,'2026-12-24 08:59:19'),(8,'TUT-BKS-001','Kak Reza Mahendra','tidak_tetap','EduA Cabang Bekasi',48,'/images/program-mahasiswa-umum.jpg',8,1,'2026-12-24 08:59:19');
/*!40000 ALTER TABLE `tutor_publik` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ulasan_siswa`
--

DROP TABLE IF EXISTS `ulasan_siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ulasan_siswa` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `komentar` text NOT NULL,
  `nama_siswa` varchar(120) NOT NULL,
  `jenjang_siswa` varchar(60) NOT NULL DEFAULT '',
  `nama_tutor` varchar(120) NOT NULL DEFAULT '',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `status_tampil` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_ulasan_siswa_tampil` (`status_tampil`,`dibuat_pada`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ulasan_siswa`
--

LOCK TABLES `ulasan_siswa` WRITE;
/*!40000 ALTER TABLE `ulasan_siswa` DISABLE KEYS */;
INSERT INTO `ulasan_siswa` VALUES (1,5,'Penjelasan Kak Raka tentang fungsi kuadrat akhirnya bikin aku paham, bukan cuma hafal rumus. Nilai ulangan Matematika ku naik dari 72 jadi 88.','Nadia Kusuma','SMA / SMK','Kak Raka Pratama','2026-12-18 02:15:00',1),(2,5,'Kelas Bahasa Inggris-nya seru dan nggak kaku. Aku jadi lebih berani ngomong dan sekarang lebih cepat paham soal reading.','Bima Santoso','SMA / SMK','Kak Sinta Dewi','2026-12-17 09:40:00',1),(3,5,'Aku dibantu banget buat ngerti statistik buat skripsi. Kak Dimas sabar ngulang materi dari dasar sampai aku benar-benar paham.','Alya Putri','Mahasiswa','Kak Dimas Wijaya','2026-12-16 12:05:00',1),(4,5,'Belajar sama Kak Alya rasanya kayak main sambil belajar. Sekarang Rafi udah lancar perkalian dan nggak takut lagi sama pelajaran Matematika.','Rafi Akbar','SD','Kak Alya Rahmawati','2026-12-15 06:20:00',1),(5,5,'Materi Excel kantor dijelasin pakai contoh nyata pekerjaan aku. Nggak lama setelah kelas, aku langsung bisa bikin laporan otomatis di kantor.','Kevin Wijaya','Umum & Pegawai','Kak Fajar Nugroho','2026-12-14 03:30:00',1),(6,4,'Penjelasan IPA-nya enak diikuti dan banyak contoh soal. Kadang sesi terasa kurang waktu buat latihan, tapi overall membantu banget buat ulangan.','Zahra Aulia','SMP','Kak Nabila Putri','2026-12-13 08:10:00',1),(7,5,'Persiapan TOEFL-nya terarah banget. Kak Tania kasih strategi per bagian dan aku jadi lebih siap waktu tes.','Siti Rahma','Mahasiswa','Kak Tania Saputri','2026-12-12 11:45:00',1),(8,5,'Fisikanya jadi masuk akal karena Kak Reza selalu mulai dari konsep dasar lalu latihan soal bertingkat. Sekarang aku malah suka Fisika.','Dimas Arya','SMA / SMK','Kak Reza Mahendra','2026-12-11 07:00:00',1),(9,4,'Kelas conversation-nya nyaman untuk pemula kayak aku. Tutor ramah, cuma jadwalnya perlu diatur lebih awal karena slotnya cepat penuh.','Farah Diba','Umum & Pegawai','Kak Sinta Dewi','2026-12-10 13:15:00',1);
/*!40000 ALTER TABLE `ulasan_siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'landingpageedua'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-25 10:08:59
