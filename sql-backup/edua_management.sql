-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: edua_management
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
-- Table structure for table `area_presensi`
--

DROP TABLE IF EXISTS `area_presensi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `area_presensi` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama_area` varchar(100) NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `radius_meter` int(10) unsigned NOT NULL DEFAULT 100,
  `keterangan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_area_cabang` (`cabang_id`),
  CONSTRAINT `fk_area_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `area_presensi`
--

LOCK TABLES `area_presensi` WRITE;
/*!40000 ALTER TABLE `area_presensi` DISABLE KEYS */;
/*!40000 ALTER TABLE `area_presensi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bagan_akun`
--

DROP TABLE IF EXISTS `bagan_akun`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bagan_akun` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `induk_id` int(10) unsigned DEFAULT NULL,
  `kode_akun` varchar(30) NOT NULL,
  `nama_akun` varchar(120) NOT NULL,
  `tipe_akun` enum('aset','kewajiban','modal','pendapatan','beban') NOT NULL,
  `saldo_normal` enum('debet','kredit') NOT NULL,
  `is_header` tinyint(1) NOT NULL DEFAULT 0,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_akun` (`cabang_id`,`kode_akun`),
  KEY `fk_akun_induk` (`induk_id`),
  CONSTRAINT `fk_akun_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_akun_induk` FOREIGN KEY (`induk_id`) REFERENCES `bagan_akun` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bagan_akun`
--

LOCK TABLES `bagan_akun` WRITE;
/*!40000 ALTER TABLE `bagan_akun` DISABLE KEYS */;
INSERT INTO `bagan_akun` VALUES (1,1,NULL,'1-00000','ASET','aset','debet',1,1),(2,1,NULL,'2-00000','KEWAJIBAN','kewajiban','kredit',1,1),(3,1,NULL,'3-00000','MODAL','modal','kredit',1,1),(4,1,NULL,'4-00000','PENDAPATAN','pendapatan','kredit',1,1),(5,1,NULL,'5-00000','BEBAN OPERASIONAL','beban','debet',1,1),(6,1,1,'1-10101','Kas Tunai','aset','debet',0,1),(7,1,1,'1-10102','Bank BCA / Utama','aset','debet',0,1),(8,1,1,'1-10103','Saldo Payment Gateway (QRIS/VA)','aset','debet',0,1),(9,1,1,'1-10201','Piutang Siswa','aset','debet',0,1),(10,1,2,'2-10101','Pendapatan Diterima Dimuka','kewajiban','kredit',0,1),(11,1,3,'3-10101','Modal Disetor','modal','kredit',0,1),(12,1,4,'4-10101','Pendapatan Jasa Bimbel','pendapatan','kredit',0,1),(13,1,4,'4-10201','Pendapatan Lain-Lain (Buku/Modul)','pendapatan','kredit',0,1),(14,1,5,'5-10101','Beban Gaji Karyawan Tetap','beban','debet',0,1),(15,1,5,'5-10102','Beban Honor Tutor Tidak Tetap','beban','debet',0,1),(16,1,5,'5-10201','Beban Operasional & Utilitas','beban','debet',0,1);
/*!40000 ALTER TABLE `bagan_akun` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `barang_inventaris`
--

DROP TABLE IF EXISTS `barang_inventaris`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `barang_inventaris` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `kode_barang` varchar(30) NOT NULL,
  `nama_barang` varchar(120) NOT NULL,
  `kategori` varchar(60) NOT NULL DEFAULT 'Modul / Buku',
  `harga_jual` decimal(15,2) NOT NULL DEFAULT 0.00,
  `stok` int(11) NOT NULL DEFAULT 0,
  `batas_minimum` int(11) NOT NULL DEFAULT 5,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_barang` (`cabang_id`,`kode_barang`),
  CONSTRAINT `fk_barang_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `barang_inventaris`
--

LOCK TABLES `barang_inventaris` WRITE;
/*!40000 ALTER TABLE `barang_inventaris` DISABLE KEYS */;
/*!40000 ALTER TABLE `barang_inventaris` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cabang`
--

DROP TABLE IF EXISTS `cabang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cabang` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(20) NOT NULL,
  `nama` varchar(120) NOT NULL,
  `alamat` text DEFAULT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `zona_waktu` varchar(50) NOT NULL DEFAULT 'Asia/Jakarta',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cabang`
--

LOCK TABLES `cabang` WRITE;
/*!40000 ALTER TABLE `cabang` DISABLE KEYS */;
INSERT INTO `cabang` VALUES (1,'PUSAT','EduA Indonesia - Pusat','Komplek Masjid Al Huda, Jl. Almunawaroh Gg. Suroyudho, RT.03/RW.02, Kutabanjarnegara, Banjarnegara, Central Java 53415','+62 877-0525-8885','Asia/Jakarta',1,'2026-12-22 13:35:16','2026-12-24 12:21:22'),(2,'CBG01','EduA Cabang 1','Jl. Soekarno Hatta No. 210, Bandung Timur','022-7562002','Asia/Jakarta',1,'2026-12-22 14:05:34','2026-12-24 13:57:38');
/*!40000 ALTER TABLE `cabang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detail_jurnal`
--

DROP TABLE IF EXISTS `detail_jurnal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `detail_jurnal` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `jurnal_id` bigint(20) unsigned NOT NULL,
  `akun_id` int(10) unsigned NOT NULL,
  `debet` decimal(15,2) NOT NULL DEFAULT 0.00,
  `kredit` decimal(15,2) NOT NULL DEFAULT 0.00,
  `catatan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_dj_jurnal` (`jurnal_id`),
  KEY `fk_dj_akun` (`akun_id`),
  CONSTRAINT `fk_dj_akun` FOREIGN KEY (`akun_id`) REFERENCES `bagan_akun` (`id`),
  CONSTRAINT `fk_dj_jurnal` FOREIGN KEY (`jurnal_id`) REFERENCES `jurnal_umum` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detail_jurnal`
--

LOCK TABLES `detail_jurnal` WRITE;
/*!40000 ALTER TABLE `detail_jurnal` DISABLE KEYS */;
/*!40000 ALTER TABLE `detail_jurnal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exam_results`
--

DROP TABLE IF EXISTS `exam_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `exam_results` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `external_session_id` int(11) DEFAULT NULL,
  `session_name` varchar(120) DEFAULT NULL,
  `nomor_induk` varchar(60) NOT NULL,
  `nama_lengkap` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `raw_listening` int(11) NOT NULL DEFAULT 0,
  `raw_structure` int(11) NOT NULL DEFAULT 0,
  `raw_reading` int(11) NOT NULL DEFAULT 0,
  `skala_listening` int(11) NOT NULL DEFAULT 0,
  `skala_structure` int(11) NOT NULL DEFAULT 0,
  `skala_reading` int(11) NOT NULL DEFAULT 0,
  `total_skor_toefl` int(11) NOT NULL,
  `level_cefr` varchar(16) DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_exam_results_nomor_sesi` (`nomor_induk`,`external_session_id`),
  KEY `idx_exam_results_nomor_induk` (`nomor_induk`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exam_results`
--

LOCK TABLES `exam_results` WRITE;
/*!40000 ALTER TABLE `exam_results` DISABLE KEYS */;
/*!40000 ALTER TABLE `exam_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hari_libur`
--

DROP TABLE IF EXISTS `hari_libur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `hari_libur` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `nama_libur` varchar(120) NOT NULL,
  `jenis` enum('libur_penuh','event_spesial') NOT NULL DEFAULT 'libur_penuh',
  `jam_acara` varchar(60) DEFAULT NULL,
  `lokasi` varchar(140) DEFAULT NULL,
  `deskripsi` text DEFAULT NULL,
  `sumber` varchar(40) NOT NULL DEFAULT 'Lembaga',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_libur` (`cabang_id`,`tanggal`),
  CONSTRAINT `fk_libur_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hari_libur`
--

LOCK TABLES `hari_libur` WRITE;
/*!40000 ALTER TABLE `hari_libur` DISABLE KEYS */;
/*!40000 ALTER TABLE `hari_libur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hasil_ujian_eksternal`
--

DROP TABLE IF EXISTS `hasil_ujian_eksternal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `hasil_ujian_eksternal` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `prospek_id` int(10) unsigned DEFAULT NULL,
  `referensi_exam` varchar(80) DEFAULT NULL,
  `nama_peserta` varchar(120) NOT NULL,
  `email_peserta` varchar(120) DEFAULT NULL,
  `nama_ujian` varchar(120) NOT NULL DEFAULT 'TOEFL ITP',
  `skor_listening` int(11) DEFAULT NULL,
  `skor_structure` int(11) DEFAULT NULL,
  `skor_reading` int(11) DEFAULT NULL,
  `skor_total` int(11) NOT NULL,
  `level_cefr` varchar(10) DEFAULT NULL,
  `url_sertifikat` varchar(255) DEFAULT NULL,
  `selesai_pada` datetime DEFAULT NULL,
  `diterima_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `referensi_exam` (`referensi_exam`),
  KEY `fk_exam_cabang` (`cabang_id`),
  KEY `fk_exam_siswa` (`siswa_id`),
  KEY `fk_exam_prospek` (`prospek_id`),
  CONSTRAINT `fk_exam_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_prospek` FOREIGN KEY (`prospek_id`) REFERENCES `prospek` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hasil_ujian_eksternal`
--

LOCK TABLES `hasil_ujian_eksternal` WRITE;
/*!40000 ALTER TABLE `hasil_ujian_eksternal` DISABLE KEYS */;
/*!40000 ALTER TABLE `hasil_ujian_eksternal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `izin_peran`
--

DROP TABLE IF EXISTS `izin_peran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `izin_peran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `peran_id` int(10) unsigned NOT NULL,
  `modul` varchar(60) NOT NULL,
  `bisa_lihat` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_tambah` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_ubah` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_hapus` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_setujui` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_ekspor` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_peran_modul` (`peran_id`,`modul`),
  CONSTRAINT `fk_izin_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `izin_peran`
--

LOCK TABLES `izin_peran` WRITE;
/*!40000 ALTER TABLE `izin_peran` DISABLE KEYS */;
/*!40000 ALTER TABLE `izin_peran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `izin_tutor`
--

DROP TABLE IF EXISTS `izin_tutor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `izin_tutor` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `tutor_id` int(10) unsigned NOT NULL,
  `sesi_id` bigint(20) unsigned DEFAULT NULL,
  `tanggal_izin` date NOT NULL,
  `jenis` enum('Sakit','Izin','Keperluan Lain') NOT NULL DEFAULT 'Izin',
  `alasan` varchar(255) NOT NULL,
  `status` enum('menunggu','disetujui','ditolak') NOT NULL DEFAULT 'menunggu',
  `tutor_pengganti_id` int(10) unsigned DEFAULT NULL,
  `catatan_admin` varchar(255) DEFAULT NULL,
  `diproses_oleh` int(10) unsigned DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `izin_tutor`
--

LOCK TABLES `izin_tutor` WRITE;
/*!40000 ALTER TABLE `izin_tutor` DISABLE KEYS */;
/*!40000 ALTER TABLE `izin_tutor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jadwal_rutin`
--

DROP TABLE IF EXISTS `jadwal_rutin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jadwal_rutin` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cabang_id` int(11) NOT NULL DEFAULT 1,
  `tipe_kelas` enum('REGULER','PRIVATE') NOT NULL DEFAULT 'REGULER',
  `rombel_id` int(11) DEFAULT NULL,
  `siswa_id` int(11) DEFAULT NULL,
  `tutor_id` int(11) NOT NULL,
  `mapel_id` int(11) DEFAULT NULL,
  `hari` enum('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu') NOT NULL DEFAULT 'Senin',
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `lokasi` enum('DI_TEMPAT','DI_RUMAH_SISWA','ONLINE') NOT NULL DEFAULT 'DI_TEMPAT',
  `nama_lokasi` varchar(150) DEFAULT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jadwal_rutin`
--

LOCK TABLES `jadwal_rutin` WRITE;
/*!40000 ALTER TABLE `jadwal_rutin` DISABLE KEYS */;
/*!40000 ALTER TABLE `jadwal_rutin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jurnal_umum`
--

DROP TABLE IF EXISTS `jurnal_umum`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jurnal_umum` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nomor_referensi` varchar(40) NOT NULL,
  `tanggal_jurnal` date NOT NULL,
  `modul_sumber` varchar(40) NOT NULL,
  `id_sumber` varchar(60) DEFAULT NULL,
  `keterangan` varchar(255) NOT NULL,
  `total_debet` decimal(15,2) NOT NULL,
  `total_kredit` decimal(15,2) NOT NULL,
  `dibuat_oleh` int(10) unsigned DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nomor_referensi` (`nomor_referensi`),
  KEY `fk_jurnal_cabang` (`cabang_id`),
  KEY `fk_jurnal_pembuat` (`dibuat_oleh`),
  CONSTRAINT `fk_jurnal_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_jurnal_pembuat` FOREIGN KEY (`dibuat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_jurnal_seimbang` CHECK (`total_debet` = `total_kredit` and `total_debet` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jurnal_umum`
--

LOCK TABLES `jurnal_umum` WRITE;
/*!40000 ALTER TABLE `jurnal_umum` DISABLE KEYS */;
/*!40000 ALTER TABLE `jurnal_umum` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `komponen_gaji`
--

DROP TABLE IF EXISTS `komponen_gaji`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `komponen_gaji` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `tipe` enum('pendapatan','potongan') NOT NULL DEFAULT 'pendapatan',
  `sumber_hitung` enum('tetap','jumlah_presensi','sesi_mengajar','komisi_program') NOT NULL DEFAULT 'tetap',
  `nominal_default` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `komponen_gaji`
--

LOCK TABLES `komponen_gaji` WRITE;
/*!40000 ALTER TABLE `komponen_gaji` DISABLE KEYS */;
/*!40000 ALTER TABLE `komponen_gaji` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kunci_api`
--

DROP TABLE IF EXISTS `kunci_api`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kunci_api` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_integrasi` varchar(100) NOT NULL,
  `layanan` enum('landing_page','edua_exam','lainnya') NOT NULL DEFAULT 'edua_exam',
  `api_key` varchar(80) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `terakhir_dipakai` timestamp NULL DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `api_key` (`api_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kunci_api`
--

LOCK TABLES `kunci_api` WRITE;
/*!40000 ALTER TABLE `kunci_api` DISABLE KEYS */;
/*!40000 ALTER TABLE `kunci_api` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `log_audit`
--

DROP TABLE IF EXISTS `log_audit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `log_audit` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `modul` varchar(60) NOT NULL,
  `aksi` varchar(40) NOT NULL,
  `tipe_entitas` varchar(60) DEFAULT NULL,
  `id_entitas` varchar(60) DEFAULT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `data_lama_json` longtext DEFAULT NULL,
  `data_baru_json` longtext DEFAULT NULL,
  `alamat_ip` varchar(45) DEFAULT NULL,
  `browser` varchar(255) DEFAULT NULL,
  `sistem_operasi` varchar(80) DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_audit_modul_tanggal` (`modul`,`dibuat_pada`),
  KEY `fk_audit_pengguna` (`pengguna_id`),
  KEY `fk_audit_cabang` (`cabang_id`),
  CONSTRAINT `fk_audit_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `log_audit`
--

LOCK TABLES `log_audit` WRITE;
/*!40000 ALTER TABLE `log_audit` DISABLE KEYS */;
INSERT INTO `log_audit` VALUES (1,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','Windows','2026-12-25 03:16:38');
/*!40000 ALTER TABLE `log_audit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_rate_payroll`
--

DROP TABLE IF EXISTS `master_rate_payroll`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `master_rate_payroll` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama_rate` varchar(120) NOT NULL,
  `tutor_cohort` enum('LEGACY','NEW') NOT NULL DEFAULT 'NEW',
  `tipe_kelas` enum('REGULER','PRIVATE') NOT NULL DEFAULT 'REGULER',
  `jenjang` enum('SD','SMP','SMA','UMUM') NOT NULL DEFAULT 'SD',
  `basis_kuota_siswa` int(11) NOT NULL DEFAULT 10,
  `frekuensi_mingguan` int(11) NOT NULL DEFAULT 2,
  `tarif_dasar` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tarif_private_sesi` decimal(12,2) NOT NULL DEFAULT 0.00,
  `transport_fee_default` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payroll_matrix` (`tutor_cohort`,`tipe_kelas`,`jenjang`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_rate_payroll`
--

LOCK TABLES `master_rate_payroll` WRITE;
/*!40000 ALTER TABLE `master_rate_payroll` DISABLE KEYS */;
INSERT INTO `master_rate_payroll` VALUES (1,'Reguler SD - Tutor Lama (per anak)','LEGACY','REGULER','SD',1,2,10000.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(2,'Reguler SMP - Tutor Lama (per anak)','LEGACY','REGULER','SMP',1,2,11000.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(3,'Reguler SMA - Tutor Lama (per anak)','LEGACY','REGULER','SMA',1,2,12500.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(4,'Private SD - Tutor Lama (per meeting)','LEGACY','PRIVATE','SD',1,2,0.00,30000.00,15000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(5,'Private SMP - Tutor Lama (per meeting)','LEGACY','PRIVATE','SMP',1,2,0.00,30000.00,15000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(6,'Private SMA - Tutor Lama (per meeting)','LEGACY','PRIVATE','SMA',1,2,0.00,40000.00,15000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(7,'Reguler SD - Tutor Baru (per meeting)','NEW','REGULER','SD',1,2,30000.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(8,'Reguler SMP - Tutor Baru (per meeting)','NEW','REGULER','SMP',1,2,35000.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(9,'Reguler SMA - Tutor Baru (per meeting)','NEW','REGULER','SMA',1,2,40000.00,0.00,0.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(10,'Private SD - Tutor Baru (per meeting)','NEW','PRIVATE','SD',1,2,0.00,30000.00,20000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(11,'Private SMP - Tutor Baru (per meeting)','NEW','PRIVATE','SMP',1,2,0.00,35000.00,20000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(12,'Private SMA - Tutor Baru (per meeting)','NEW','PRIVATE','SMA',1,2,0.00,40000.00,20000.00,1,'2026-12-22 20:35:17','2026-12-24 18:48:06'),(19,'Private Umum - Tutor Lama (per meeting)','LEGACY','PRIVATE','UMUM',1,2,0.00,50000.00,15000.00,1,'2026-12-24 18:48:06','2026-12-24 18:48:06');
/*!40000 ALTER TABLE `master_rate_payroll` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_tarif_siswa`
--

DROP TABLE IF EXISTS `master_tarif_siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `master_tarif_siswa` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama_tarif` varchar(120) NOT NULL,
  `cohort_type` enum('LEGACY','NEW') NOT NULL DEFAULT 'NEW',
  `tipe_kelas` enum('REGULER','PRIVATE') NOT NULL DEFAULT 'REGULER',
  `jenjang` enum('SD','SMP','SMA','UMUM') NOT NULL DEFAULT 'SD',
  `kuota_sesi` int(11) NOT NULL DEFAULT 8,
  `frekuensi_mingguan` int(11) NOT NULL DEFAULT 2,
  `tarif_paket` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tarif_extra_sesi` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tarif_matrix` (`cohort_type`,`tipe_kelas`,`jenjang`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_tarif_siswa`
--

LOCK TABLES `master_tarif_siswa` WRITE;
/*!40000 ALTER TABLE `master_tarif_siswa` DISABLE KEYS */;
INSERT INTO `master_tarif_siswa` VALUES (1,'Reguler SD (Siswa Lama)','LEGACY','REGULER','SD',8,2,245000.00,30625.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(2,'Reguler SMP (Siswa Lama)','LEGACY','REGULER','SMP',8,2,275000.00,34375.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(3,'Reguler SMA (Siswa Lama)','LEGACY','REGULER','SMA',8,2,375000.00,46875.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(4,'Private SD (Siswa Lama)','LEGACY','PRIVATE','SD',8,2,625000.00,78125.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(5,'Private SMP (Siswa Lama)','LEGACY','PRIVATE','SMP',8,2,750000.00,93750.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(6,'Private SMA (Siswa Lama)','LEGACY','PRIVATE','SMA',8,2,815000.00,101875.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(7,'Reguler SD (Siswa Baru)','NEW','REGULER','SD',8,2,245000.00,30625.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(8,'Reguler SMP (Siswa Baru)','NEW','REGULER','SMP',8,2,275000.00,34375.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(9,'Reguler SMA (Siswa Baru)','NEW','REGULER','SMA',8,2,375000.00,46875.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(10,'Reguler Dewasa/Umum (Siswa Baru)','NEW','REGULER','UMUM',8,2,595000.00,74375.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(11,'Private SD (Siswa Baru)','NEW','PRIVATE','SD',8,2,625000.00,78125.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(12,'Private SMP (Siswa Baru)','NEW','PRIVATE','SMP',8,2,750000.00,93750.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(13,'Private SMA (Siswa Baru)','NEW','PRIVATE','SMA',8,2,815000.00,101875.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22'),(14,'Private 1 Siswa Dewasa/Umum (Siswa Baru)','NEW','PRIVATE','UMUM',8,2,1050000.00,131250.00,1,'2026-12-22 20:35:17','2026-12-24 19:21:22');
/*!40000 ALTER TABLE `master_tarif_siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mata_pelajaran`
--

DROP TABLE IF EXISTS `mata_pelajaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mata_pelajaran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `kode` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_mapel` (`cabang_id`,`kode`),
  CONSTRAINT `fk_mapel_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mata_pelajaran`
--

LOCK TABLES `mata_pelajaran` WRITE;
/*!40000 ALTER TABLE `mata_pelajaran` DISABLE KEYS */;
INSERT INTO `mata_pelajaran` VALUES (1,1,'ENG-KIDS','English for Kids (SD)',1),(2,1,'ENG-TEENS','English for Teens (SMP)',1),(3,1,'ENG-CONV','English Conversation & Grammar',1),(4,1,'ENG-TOEFL','TOEFL & Academic English (SMA/Umum)',1),(5,1,'ENG-BIZ','Business English',1),(6,1,'GEN','General English',1),(7,1,'ESP','English for Specific Purpose',1),(8,1,'TEEN','English for Teenagers',1),(9,1,'CHILD','English for Children',1),(10,1,'MTK','Matematika SD & SMP',1),(11,1,'TKA','Persiapan TKA SD & SMP',1);
/*!40000 ALTER TABLE `mata_pelajaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paket_belajar`
--

DROP TABLE IF EXISTS `paket_belajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `paket_belajar` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `program_id` int(10) unsigned NOT NULL,
  `mapel_id` int(10) unsigned DEFAULT NULL,
  `nama` varchar(120) NOT NULL,
  `tipe_tagihan` enum('kuota','bulanan','intensif') NOT NULL DEFAULT 'kuota',
  `jumlah_sesi` int(10) unsigned NOT NULL DEFAULT 8,
  `masa_berlaku_hari` int(10) unsigned NOT NULL DEFAULT 30,
  `harga` decimal(15,2) NOT NULL DEFAULT 0.00,
  `tipe_bagi_hasil_tutor` enum('nominal','persen') NOT NULL DEFAULT 'nominal',
  `nilai_bagi_hasil_tutor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_paket_program` (`program_id`),
  KEY `fk_paket_mapel` (`mapel_id`),
  CONSTRAINT `fk_paket_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_paket_program` FOREIGN KEY (`program_id`) REFERENCES `program_belajar` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paket_belajar`
--

LOCK TABLES `paket_belajar` WRITE;
/*!40000 ALTER TABLE `paket_belajar` DISABLE KEYS */;
INSERT INTO `paket_belajar` VALUES (1,1,1,'English Reguler 8 Sesi','kuota',8,30,550000.00,'nominal',95000.00,0),(2,2,3,'English Private 8 Sesi','kuota',8,30,1200000.00,'nominal',115000.00,0),(3,3,4,'TOEFL / Conversation 8 Sesi','kuota',8,30,750000.00,'nominal',110000.00,0),(4,4,NULL,'Anak 4–6 Thn — Reguler (8x Pertemuan)','',8,30,275000.00,'nominal',0.00,1),(5,4,NULL,'Anak 4–6 Thn — Privat (8x Pertemuan)','',8,30,625000.00,'nominal',0.00,1),(6,4,NULL,'SD — Reguler (8x Pertemuan)','',8,30,245000.00,'nominal',0.00,1),(7,4,NULL,'SD — Privat (8x Pertemuan)','',8,30,625000.00,'nominal',0.00,1),(8,3,NULL,'SMP — Reguler (8x Pertemuan)','',8,30,275000.00,'nominal',0.00,1),(9,3,NULL,'SMP — Privat (8x Pertemuan)','',8,30,750000.00,'nominal',0.00,1),(10,3,NULL,'SMA — Reguler (1 Bulan)','bulanan',8,30,375000.00,'nominal',0.00,1),(11,3,NULL,'SMA — Reguler (3 Bulan)','',24,90,990000.00,'nominal',0.00,1),(12,3,NULL,'SMA — Reguler (1 Semester)','',48,180,1575000.00,'nominal',0.00,1),(13,3,NULL,'SMA — Privat (8x Pertemuan)','',8,30,815000.00,'nominal',0.00,1),(14,3,NULL,'Conversation SMP (Sabtu / Bulan)','bulanan',4,30,100000.00,'nominal',0.00,1),(15,3,NULL,'Conversation SMA (Sabtu / Bulan)','bulanan',4,30,100000.00,'nominal',0.00,1),(16,1,NULL,'Dewasa — Reguler (8x Pertemuan)','',8,30,595000.00,'nominal',0.00,1),(17,1,NULL,'Dewasa — Reguler (24x Pertemuan)','',24,90,1650000.00,'nominal',0.00,1),(18,1,NULL,'Dewasa — Reguler (48x Pertemuan)','',48,180,2850000.00,'nominal',0.00,1),(19,1,NULL,'Dewasa — Private 2 Siswa (8x Pertemuan)','',8,30,850000.00,'nominal',0.00,1),(20,1,NULL,'Dewasa — Private 2 Siswa (24x Pertemuan)','',24,90,2250000.00,'nominal',0.00,1),(21,1,NULL,'Dewasa — Private 2 Siswa (48x Pertemuan)','',48,180,4200000.00,'nominal',0.00,1),(22,1,NULL,'Dewasa — Private 1 Siswa (8x Pertemuan)','',8,30,1050000.00,'nominal',0.00,1),(23,1,NULL,'Dewasa — Private 1 Siswa (24x Pertemuan)','',24,90,2850000.00,'nominal',0.00,1),(24,1,NULL,'Dewasa — Private 1 Siswa (48x Pertemuan)','',48,180,5400000.00,'nominal',0.00,1),(25,2,NULL,'ESP / Dewasa — Reguler (8x Pertemuan)','',8,30,595000.00,'nominal',0.00,1),(26,2,NULL,'ESP / Dewasa — Private 2 Siswa (8x Pertemuan)','',8,30,850000.00,'nominal',0.00,1),(27,2,NULL,'ESP / Dewasa — Private 1 Siswa (8x Pertemuan)','',8,30,1050000.00,'nominal',0.00,1),(28,5,NULL,'Matematika SD — Reguler (8x Pertemuan)','',8,30,245000.00,'nominal',0.00,1),(29,5,NULL,'Matematika SD — Privat (8x Pertemuan)','',8,30,625000.00,'nominal',0.00,1),(30,5,NULL,'Matematika SMP — Reguler (8x Pertemuan)','',8,30,275000.00,'nominal',0.00,1),(31,5,NULL,'Matematika SMP — Privat (8x Pertemuan)','',8,30,750000.00,'nominal',0.00,1),(32,6,NULL,'Persiapan TKA SD — Reguler (8x Pertemuan)','',8,30,245000.00,'nominal',0.00,1),(33,6,NULL,'Persiapan TKA SD — Privat (8x Pertemuan)','',8,30,625000.00,'nominal',0.00,1),(34,6,NULL,'Persiapan TKA SMP — Reguler (8x Pertemuan)','',8,30,275000.00,'nominal',0.00,1),(35,6,NULL,'Persiapan TKA SMP — Privat (8x Pertemuan)','',8,30,750000.00,'nominal',0.00,1);
/*!40000 ALTER TABLE `paket_belajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembayaran`
--

DROP TABLE IF EXISTS `pembayaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembayaran` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tagihan_id` bigint(20) unsigned NOT NULL,
  `metode` enum('qris_dinamis','virtual_account','transfer_manual','tunai') NOT NULL DEFAULT 'tunai',
  `referensi_gateway` varchar(100) DEFAULT NULL,
  `url_bukti` varchar(255) DEFAULT NULL,
  `nominal` decimal(15,2) NOT NULL,
  `status` enum('menunggu','terverifikasi','ditolak') NOT NULL DEFAULT 'menunggu',
  `diverifikasi_oleh` int(10) unsigned DEFAULT NULL,
  `dibayar_pada` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `referensi_gateway` (`referensi_gateway`),
  KEY `fk_bayar_tagihan` (`tagihan_id`),
  KEY `fk_bayar_verifikator` (`diverifikasi_oleh`),
  CONSTRAINT `fk_bayar_tagihan` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan` (`id`),
  CONSTRAINT `fk_bayar_verifikator` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembayaran`
--

LOCK TABLES `pembayaran` WRITE;
/*!40000 ALTER TABLE `pembayaran` DISABLE KEYS */;
/*!40000 ALTER TABLE `pembayaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembayaran_online`
--

DROP TABLE IF EXISTS `pembayaran_online`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembayaran_online` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` varchar(100) NOT NULL,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `nama_pembayar` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telepon` varchar(40) DEFAULT NULL,
  `nama_paket` varchar(150) DEFAULT NULL,
  `nominal` decimal(15,2) NOT NULL DEFAULT 0.00,
  `metode_pembayaran` varchar(60) DEFAULT NULL,
  `status` enum('pending','paid','expired','failed','refunded') NOT NULL DEFAULT 'pending',
  `provider` varchar(40) NOT NULL DEFAULT 'midtrans',
  `paid_at` datetime DEFAULT NULL,
  `raw_payload` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `idx_pay_online_status` (`status`),
  KEY `fk_pay_online_cabang` (`cabang_id`),
  CONSTRAINT `fk_pay_online_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembayaran_online`
--

LOCK TABLES `pembayaran_online` WRITE;
/*!40000 ALTER TABLE `pembayaran_online` DISABLE KEYS */;
/*!40000 ALTER TABLE `pembayaran_online` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pendaftaran_paket`
--

DROP TABLE IF EXISTS `pendaftaran_paket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pendaftaran_paket` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned NOT NULL,
  `paket_id` int(10) unsigned NOT NULL,
  `total_sesi` int(10) unsigned NOT NULL,
  `sisa_sesi` int(10) unsigned NOT NULL,
  `tanggal_kadaluarsa` date DEFAULT NULL,
  `status` enum('aktif','kadaluarsa','selesai','dibatalkan') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_daftar_cabang` (`cabang_id`),
  KEY `fk_daftar_siswa` (`siswa_id`),
  KEY `fk_daftar_paket` (`paket_id`),
  CONSTRAINT `fk_daftar_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_daftar_paket` FOREIGN KEY (`paket_id`) REFERENCES `paket_belajar` (`id`),
  CONSTRAINT `fk_daftar_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pendaftaran_paket`
--

LOCK TABLES `pendaftaran_paket` WRITE;
/*!40000 ALTER TABLE `pendaftaran_paket` DISABLE KEYS */;
/*!40000 ALTER TABLE `pendaftaran_paket` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengajuan_pengganti`
--

DROP TABLE IF EXISTS `pengajuan_pengganti`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengajuan_pengganti` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sesi_id` bigint(20) unsigned NOT NULL,
  `tutor_asal_id` int(10) unsigned NOT NULL,
  `tutor_pengganti_id` int(10) unsigned DEFAULT NULL,
  `mode_bagi_honor` enum('alih_penuh','persentase_kustom') NOT NULL DEFAULT 'alih_penuh',
  `persen_pengganti` decimal(5,2) NOT NULL DEFAULT 100.00,
  `alasan` varchar(255) NOT NULL,
  `status` enum('menunggu','diterima','ditolak','selesai') NOT NULL DEFAULT 'menunggu',
  `disetujui_oleh` int(10) unsigned DEFAULT NULL,
  `selesai_pada` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_ganti_sesi` (`sesi_id`),
  KEY `fk_ganti_asal` (`tutor_asal_id`),
  KEY `fk_ganti_pengganti` (`tutor_pengganti_id`),
  KEY `fk_ganti_approver` (`disetujui_oleh`),
  CONSTRAINT `fk_ganti_approver` FOREIGN KEY (`disetujui_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ganti_asal` FOREIGN KEY (`tutor_asal_id`) REFERENCES `tutor` (`id`),
  CONSTRAINT `fk_ganti_pengganti` FOREIGN KEY (`tutor_pengganti_id`) REFERENCES `tutor` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ganti_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengajuan_pengganti`
--

LOCK TABLES `pengajuan_pengganti` WRITE;
/*!40000 ALTER TABLE `pengajuan_pengganti` DISABLE KEYS */;
/*!40000 ALTER TABLE `pengajuan_pengganti` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengaturan_aplikasi`
--

DROP TABLE IF EXISTS `pengaturan_aplikasi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengaturan_aplikasi` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `kunci` varchar(80) NOT NULL,
  `nilai` longtext DEFAULT NULL,
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_kunci` (`cabang_id`,`kunci`),
  CONSTRAINT `fk_pengaturan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengaturan_aplikasi`
--

LOCK TABLES `pengaturan_aplikasi` WRITE;
/*!40000 ALTER TABLE `pengaturan_aplikasi` DISABLE KEYS */;
INSERT INTO `pengaturan_aplikasi` VALUES (1,1,'nama_brand','EduA Management','2026-12-22 13:35:16'),(2,1,'warna_utama','#203989','2026-12-22 13:35:16'),(3,1,'warna_aksen','#E41A2C','2026-12-22 13:35:16'),(4,1,'mata_uang','IDR','2026-12-22 13:35:16'),(5,1,'format_tanggal','dd/MM/yyyy','2026-12-22 13:35:16'),(6,1,'format_jam','24h','2026-12-22 13:35:16'),(7,1,'istilah_siswa','Siswa','2026-12-22 13:35:16'),(8,1,'istilah_tutor','Tutor','2026-12-22 13:35:16'),(9,1,'istilah_sesi','Sesi','2026-12-22 13:35:16'),(10,1,'istilah_mapel','Mata Pelajaran','2026-12-22 13:35:16'),(11,1,'toleransi_terlambat_menit','15','2026-12-22 13:35:16');
/*!40000 ALTER TABLE `pengaturan_aplikasi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengguna` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `peran_id` int(10) unsigned NOT NULL,
  `kode_pegawai` varchar(30) DEFAULT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `email` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `url_avatar` varchar(255) DEFAULT NULL,
  `status_kepegawaian` enum('tetap','kontrak','tidak_tetap','non_pegawai') NOT NULL DEFAULT 'non_pegawai',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `login_terakhir` timestamp NULL DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `kode_pegawai` (`kode_pegawai`),
  KEY `fk_pengguna_cabang` (`cabang_id`),
  KEY `fk_pengguna_peran` (`peran_id`),
  CONSTRAINT `fk_pengguna_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pengguna_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */;
INSERT INTO `pengguna` VALUES (1,1,1,'EDU-0001','Owner EduA','owner@edua.id','','$2b$10$fHzZf4lJv2LEdtFPDLbxD.TTeDrKUN8Qd/7Q044QAvHPZH2RFtKNC',NULL,'tetap',1,'2026-12-25 03:16:38','2026-12-22 14:00:30','2026-12-25 03:16:38'),(2,1,5,'TTR-PST-01','Raka Pratama, S.Pd.','raka.pusat@edua.id','081220010001','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(3,1,5,'TTR-PST-02','Nadia Kusuma, M.Pd.','nadia.pusat@edua.id','081220010002','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(4,1,5,'TTR-PST-03','Dimas Wijaya, S.Si.','dimas.pusat@edua.id','081220010003','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'kontrak',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(5,1,5,'TTR-PST-04','Aulia Putri, S.S.','aulia.pusat@edua.id','081220010004','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tidak_tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(6,1,5,'TTR-PST-05','Bagus Santoso, S.T.','bagus.pusat@edua.id','081220010005','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(7,1,5,'TTR-PST-06','Citra Lestari, M.Si.','citra.pusat@edua.id','081220010006','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'kontrak',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(8,2,5,'TTR-CB1-01','Fajar Nugroho, S.Mat.','fajar.cbg1@edua.id','081320020001','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(9,2,5,'TTR-CB1-02','Siti Rahmawati, S.Pd.','siti.cbg1@edua.id','081320020002','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(10,2,5,'TTR-CB1-03','Hendra Permana, S.Pd.','hendra.cbg1@edua.id','081320020003','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'kontrak',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(11,2,5,'TTR-CB1-04','Melati Puspita, S.Si.','melati.cbg1@edua.id','081320020004','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tidak_tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(12,2,5,'TTR-CB1-05','Reza Fauzan, M.Pd.','reza.cbg1@edua.id','081320020005','$2b$10$VHUlvfPNhqMPSNO9GZzrI.WxcTM0oI/OqUpfgtYqCT4l8myDeCiIi',NULL,'tetap',1,NULL,'2026-12-24 13:31:18','2026-12-24 13:31:18'),(13,1,6,'EDUA-267824','alma','edua-267824@edua.local','085876569441','$2b$10$RzPuVZBcVUjUsn.gq3Qsj.n1HXgwx/nigt9mNOUsZMPN.Bk8HTa/a',NULL,'non_pegawai',1,NULL,'2026-12-24 16:23:01','2026-12-24 16:23:01');
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengumuman`
--

DROP TABLE IF EXISTS `pengumuman`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengumuman` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `judul` varchar(140) NOT NULL,
  `isi` text NOT NULL,
  `audiens` enum('semua','staf','tutor','siswa') NOT NULL DEFAULT 'semua',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pengumuman_cabang` (`cabang_id`),
  CONSTRAINT `fk_pengumuman_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengumuman`
--

LOCK TABLES `pengumuman` WRITE;
/*!40000 ALTER TABLE `pengumuman` DISABLE KEYS */;
/*!40000 ALTER TABLE `pengumuman` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `penjualan_lain`
--

DROP TABLE IF EXISTS `penjualan_lain`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `penjualan_lain` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `barang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `jumlah` int(10) unsigned NOT NULL DEFAULT 1,
  `harga_satuan` decimal(15,2) NOT NULL,
  `total_nominal` decimal(15,2) NOT NULL,
  `metode` enum('tunai','transfer_manual','qris_dinamis') NOT NULL DEFAULT 'tunai',
  `keterangan` varchar(255) DEFAULT NULL,
  `dijual_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_jual_cabang` (`cabang_id`),
  KEY `fk_jual_barang` (`barang_id`),
  KEY `fk_jual_siswa` (`siswa_id`),
  CONSTRAINT `fk_jual_barang` FOREIGN KEY (`barang_id`) REFERENCES `barang_inventaris` (`id`),
  CONSTRAINT `fk_jual_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_jual_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `penjualan_lain`
--

LOCK TABLES `penjualan_lain` WRITE;
/*!40000 ALTER TABLE `penjualan_lain` DISABLE KEYS */;
/*!40000 ALTER TABLE `penjualan_lain` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `peran`
--

DROP TABLE IF EXISTS `peran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `peran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(40) NOT NULL,
  `nama` varchar(80) NOT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `peran_sistem` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `peran`
--

LOCK TABLES `peran` WRITE;
/*!40000 ALTER TABLE `peran` DISABLE KEYS */;
INSERT INTO `peran` VALUES (1,'owner','Owner','Pemilik — akses penuh, memantau & berpindah antar pusat dan semua cabang',1,'2026-12-22 13:35:16'),(2,'admin_pusat','Admin Pusat','Mengelola operasional kantor pusat',1,'2026-12-22 13:35:16'),(3,'admin_cabang','Admin Cabang','Mengelola operasional satu cabang tertentu',1,'2026-12-22 13:35:16'),(5,'tutor','Tutor / Pengajar',NULL,0,'2026-12-24 13:31:18'),(6,'siswa','Siswa / Wali','Akun portal siswa dan orang tua',1,'2026-12-24 16:23:01');
/*!40000 ALTER TABLE `peran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `peserta_event_libur`
--

DROP TABLE IF EXISTS `peserta_event_libur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `peserta_event_libur` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `hari_libur_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_peserta_event` (`hari_libur_id`,`siswa_id`),
  KEY `fk_pel_siswa` (`siswa_id`),
  CONSTRAINT `fk_pel_libur` FOREIGN KEY (`hari_libur_id`) REFERENCES `hari_libur` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pel_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `peserta_event_libur`
--

LOCK TABLES `peserta_event_libur` WRITE;
/*!40000 ALTER TABLE `peserta_event_libur` DISABLE KEYS */;
/*!40000 ALTER TABLE `peserta_event_libur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `presensi_pegawai`
--

DROP TABLE IF EXISTS `presensi_pegawai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `presensi_pegawai` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(10) unsigned NOT NULL,
  `area_id` int(10) unsigned DEFAULT NULL,
  `jenis` enum('masuk','pulang','khusus') NOT NULL DEFAULT 'masuk',
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `jarak_meter` int(11) DEFAULT NULL,
  `dalam_radius` tinyint(1) NOT NULL DEFAULT 1,
  `catatan` varchar(255) DEFAULT NULL,
  `dicatat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pp_pengguna` (`pengguna_id`),
  KEY `fk_pp_area` (`area_id`),
  CONSTRAINT `fk_pp_area` FOREIGN KEY (`area_id`) REFERENCES `area_presensi` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pp_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `presensi_pegawai`
--

LOCK TABLES `presensi_pegawai` WRITE;
/*!40000 ALTER TABLE `presensi_pegawai` DISABLE KEYS */;
/*!40000 ALTER TABLE `presensi_pegawai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `program_belajar`
--

DROP TABLE IF EXISTS `program_belajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `program_belajar` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama` varchar(120) NOT NULL,
  `honor_default_tutor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `deskripsi` text DEFAULT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_program_cabang` (`cabang_id`),
  CONSTRAINT `fk_program_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `program_belajar`
--

LOCK TABLES `program_belajar` WRITE;
/*!40000 ALTER TABLE `program_belajar` DISABLE KEYS */;
INSERT INTO `program_belajar` VALUES (1,1,'General English',30000.00,'Program bahasa Inggris umum dengan fokus percakapan (conversation) dan materi CEFR Cambridge.',1),(2,1,'English for Specific Purpose',40000.00,'Program bahasa Inggris khusus kebutuhan kerja, akademik, maupun profesi tertentu.',1),(3,1,'English for Teenagers',35000.00,'Program bahasa Inggris remaja SMP/SMA berbasis CEFR Cambridge & pendampingan tes sekolah.',1),(4,1,'English for Children',30000.00,'Program bahasa Inggris anak SD/Preschool dengan materi Cambridge Kindergarten & Kids Corner Pearson Australia.',1),(5,1,'Matematika SD & SMP',30000.00,'Pendampingan Matematika SD & SMP berbasis pemahaman konsep, PR sekolah, dan latihan soal terstruktur.',1),(6,1,'Persiapan TKA SD & SMP',35000.00,'Program intensif persiapan Tes Kemampuan Akademik (TKA) jenjang SD & SMP.',1),(7,2,'General English (Cabang 1)',30000.00,'Program bahasa Inggris umum dengan fokus percakapan (conversation).',1),(8,2,'English for Children (Cabang 1)',30000.00,'Program bahasa Inggris anak dengan materi Kids Corner Pearson Australia.',1),(9,2,'Matematika SD & SMP (Cabang 1)',30000.00,'Pendampingan Matematika SD & SMP serta persiapan TKA.',1);
/*!40000 ALTER TABLE `program_belajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prospek`
--

DROP TABLE IF EXISTS `prospek`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `prospek` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `sumber_id` int(10) unsigned DEFAULT NULL,
  `penanggung_jawab_id` int(10) unsigned DEFAULT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) NOT NULL,
  `email` varchar(120) DEFAULT NULL,
  `minat_mapel` varchar(100) DEFAULT NULL,
  `tahap` enum('baru','dihubungi','jadwal_trial','selesai_trial','bergabung','batal') NOT NULL DEFAULT 'baru',
  `jadwal_followup` datetime DEFAULT NULL,
  `jadwal_trial` datetime DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `catatan` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_prospek_cabang` (`cabang_id`),
  KEY `fk_prospek_sumber` (`sumber_id`),
  KEY `fk_prospek_pj` (`penanggung_jawab_id`),
  KEY `fk_prospek_siswa` (`siswa_id`),
  CONSTRAINT `fk_prospek_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_prospek_pj` FOREIGN KEY (`penanggung_jawab_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_sumber` FOREIGN KEY (`sumber_id`) REFERENCES `sumber_prospek` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prospek`
--

LOCK TABLES `prospek` WRITE;
/*!40000 ALTER TABLE `prospek` DISABLE KEYS */;
/*!40000 ALTER TABLE `prospek` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rekap_presensi_staf`
--

DROP TABLE IF EXISTS `rekap_presensi_staf`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rekap_presensi_staf` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama_pegawai` varchar(120) NOT NULL,
  `jabatan` enum('tutor','staf','admin') NOT NULL DEFAULT 'tutor',
  `tanggal` date NOT NULL,
  `status` enum('hadir','izin','sakit','alpha') NOT NULL DEFAULT 'hadir',
  `jam_masuk` varchar(10) DEFAULT NULL,
  `jam_pulang` varchar(10) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `dicatat_oleh` int(10) unsigned DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_presensi_cabang_tgl` (`cabang_id`,`tanggal`),
  KEY `fk_rekap_presensi_pencatat` (`dicatat_oleh`),
  CONSTRAINT `fk_rekap_presensi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rekap_presensi_pencatat` FOREIGN KEY (`dicatat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rekap_presensi_staf`
--

LOCK TABLES `rekap_presensi_staf` WRITE;
/*!40000 ALTER TABLE `rekap_presensi_staf` DISABLE KEYS */;
/*!40000 ALTER TABLE `rekap_presensi_staf` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rombel_anggota`
--

DROP TABLE IF EXISTS `rombel_anggota`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rombel_anggota` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `rombel_id` int(11) NOT NULL,
  `siswa_id` int(11) NOT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rombel_siswa` (`rombel_id`,`siswa_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rombel_anggota`
--

LOCK TABLES `rombel_anggota` WRITE;
/*!40000 ALTER TABLE `rombel_anggota` DISABLE KEYS */;
/*!40000 ALTER TABLE `rombel_anggota` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rombel_kelas`
--

DROP TABLE IF EXISTS `rombel_kelas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rombel_kelas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cabang_id` int(11) NOT NULL DEFAULT 1,
  `nama_rombel` varchar(100) NOT NULL,
  `jenjang` enum('SD','SMP','SMA','UMUM') NOT NULL DEFAULT 'SD',
  `mapel_id` int(11) DEFAULT NULL,
  `tutor_id` int(11) DEFAULT NULL,
  `frekuensi_mingguan` int(11) NOT NULL DEFAULT 2,
  `ruangan_atau_link` varchar(150) DEFAULT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rombel_kelas`
--

LOCK TABLES `rombel_kelas` WRITE;
/*!40000 ALTER TABLE `rombel_kelas` DISABLE KEYS */;
/*!40000 ALTER TABLE `rombel_kelas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesi_kehadiran`
--

DROP TABLE IF EXISTS `sesi_kehadiran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sesi_kehadiran` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sesi_id` int(11) NOT NULL,
  `siswa_id` int(11) NOT NULL,
  `status_hadir` enum('HADIR','ALPA','IZIN','SAKIT') NOT NULL DEFAULT 'HADIR',
  `catatan` varchar(255) DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sesi_siswa` (`sesi_id`,`siswa_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesi_kehadiran`
--

LOCK TABLES `sesi_kehadiran` WRITE;
/*!40000 ALTER TABLE `sesi_kehadiran` DISABLE KEYS */;
/*!40000 ALTER TABLE `sesi_kehadiran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesi_kelas`
--

DROP TABLE IF EXISTS `sesi_kelas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sesi_kelas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `mapel_id` int(10) unsigned NOT NULL,
  `tutor_utama_id` int(10) unsigned NOT NULL,
  `tutor_aktual_id` int(10) unsigned NOT NULL,
  `nama_lokasi` varchar(120) DEFAULT NULL,
  `waktu_mulai` datetime NOT NULL,
  `waktu_selesai` datetime NOT NULL,
  `nominal_honor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status` enum('terjadwal','berlangsung','selesai','tidak_hadir','izin','dibatalkan') NOT NULL DEFAULT 'terjadwal',
  `catatan` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `tipe_kelas` enum('REGULER','PRIVATE') NOT NULL DEFAULT 'PRIVATE',
  `rombel_id` int(11) DEFAULT NULL,
  `jadwal_rutin_id` int(11) DEFAULT NULL,
  `lokasi` enum('DI_TEMPAT','DI_RUMAH_SISWA','ONLINE') NOT NULL DEFAULT 'DI_TEMPAT',
  `transport_fee` decimal(12,2) NOT NULL DEFAULT 0.00,
  `is_rescheduled` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_reschedule` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sesi_waktu_mulai` (`waktu_mulai`),
  KEY `fk_sesi_cabang` (`cabang_id`),
  KEY `fk_sesi_siswa` (`siswa_id`),
  KEY `fk_sesi_mapel` (`mapel_id`),
  KEY `fk_sesi_tutor_utama` (`tutor_utama_id`),
  KEY `fk_sesi_tutor_aktual` (`tutor_aktual_id`),
  CONSTRAINT `fk_sesi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_sesi_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran` (`id`),
  CONSTRAINT `fk_sesi_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_sesi_tutor_aktual` FOREIGN KEY (`tutor_aktual_id`) REFERENCES `tutor` (`id`),
  CONSTRAINT `fk_sesi_tutor_utama` FOREIGN KEY (`tutor_utama_id`) REFERENCES `tutor` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesi_kelas`
--

LOCK TABLES `sesi_kelas` WRITE;
/*!40000 ALTER TABLE `sesi_kelas` DISABLE KEYS */;
/*!40000 ALTER TABLE `sesi_kelas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `siswa`
--

DROP TABLE IF EXISTS `siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `siswa` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `nis` varchar(30) NOT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `telepon_wali` varchar(30) DEFAULT NULL,
  `nama_ortu` varchar(120) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `asal_sekolah` varchar(120) DEFAULT NULL,
  `jenjang_kelas` varchar(30) DEFAULT NULL,
  `program_minat` varchar(120) DEFAULT NULL,
  `kode_akses_wali` varchar(6) DEFAULT NULL,
  `status` enum('aktif','cuti','alumni','nonaktif') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `cohort_type` enum('LEGACY','NEW') NOT NULL DEFAULT 'NEW',
  `is_legacy` tinyint(1) NOT NULL DEFAULT 0,
  `billing_reminder_type` enum('AWAL_BULAN','AKHIR_BULAN','MANUAL') NOT NULL DEFAULT 'AWAL_BULAN',
  `report_frequency` enum('MINGGUAN','PER_SEMESTER') NOT NULL DEFAULT 'MINGGUAN',
  `tipe_kelas_utama` enum('REGULER','PRIVATE') NOT NULL DEFAULT 'REGULER',
  `kuota_sesi_bulanan` int(11) NOT NULL DEFAULT 8,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nis` (`nis`),
  KEY `fk_siswa_cabang` (`cabang_id`),
  KEY `fk_siswa_pengguna` (`pengguna_id`),
  CONSTRAINT `fk_siswa_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_siswa_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=106 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `siswa`
--

LOCK TABLES `siswa` WRITE;
/*!40000 ALTER TABLE `siswa` DISABLE KEYS */;
INSERT INTO `siswa` VALUES (1,1,NULL,'PST-26-001','Aditya Pratama','085711100000','081233200000',NULL,'aditya.pratama.1@siswa.edua.id','SDN Merdeka 1','SD Kelas 4','English for Children','100000','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(2,1,NULL,'PST-26-002','Alya Wijaya','085711100073','081233200097',NULL,'alya.wijaya.2@siswa.edua.id','SDN Pajajaran 2','SD Kelas 5','English for Children','107919','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(3,1,NULL,'PST-26-003','Amanda Nugroho','085711100146','081233200194',NULL,'amanda.nugroho.3@siswa.edua.id','SMPN 2 Bandung','SD Kelas 6','English for Children','115838','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(4,1,NULL,'PST-26-004','Andika Mahendra','085711100219','081233200291',NULL,'andika.mahendra.4@siswa.edua.id','SMPN 5 Bandung','SMP Kelas 7','English for Teenagers','123757','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(5,1,NULL,'PST-26-005','Anisa Fauzan','085711100292','081233200388',NULL,'anisa.fauzan.5@siswa.edua.id','SMAN 3 Bandung','SMP Kelas 8','English for Teenagers','131676','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(6,1,NULL,'PST-26-006','Arif Nasution','085711100365','081233200485',NULL,'arif.nasution.6@siswa.edua.id','SMAN 5 Bandung','SMP Kelas 9','English for Teenagers','139595','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(7,1,NULL,'PST-26-007','Aulia Setiawan','085711100438','081233200582',NULL,'aulia.setiawan.7@siswa.edua.id','SMAN 8 Bandung','SMA Kelas 10','General English','147514','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(8,1,NULL,'PST-26-008','Bagas Rahmawati','085711100511','081233200679',NULL,'bagas.rahmawati.8@siswa.edua.id','SDN Merdeka 1','SMA Kelas 11','General English','155433','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','MINGGUAN','REGULER',8),(9,1,NULL,'PST-26-009','Bima Pratama','085711100584','081233200776',NULL,'bima.pratama.9@siswa.edua.id','SDN Pajajaran 2','SMA Kelas 12','General English','163352','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(10,1,NULL,'PST-26-010','Cahya Wijaya','085711100657','081233200873',NULL,'cahya.wijaya.10@siswa.edua.id','SMPN 2 Bandung','SD Kelas 4','English for Children','171271','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(11,1,NULL,'PST-26-011','Chandra Nugroho','085711100730','081233200970',NULL,'chandra.nugroho.11@siswa.edua.id','SMPN 5 Bandung','SD Kelas 5','English for Children','179190','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(12,1,NULL,'PST-26-012','Citra Mahendra','085711100803','081233201067',NULL,'citra.mahendra.12@siswa.edua.id','SMAN 3 Bandung','SD Kelas 6','English for Children','187109','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(13,1,NULL,'PST-26-013','Daffa Fauzan','085711100876','081233201164',NULL,'daffa.fauzan.13@siswa.edua.id','SMAN 5 Bandung','SMP Kelas 7','English for Teenagers','195028','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(14,1,NULL,'PST-26-014','Danu Nasution','085711100949','081233201261',NULL,'danu.nasution.14@siswa.edua.id','SMAN 8 Bandung','SMP Kelas 8','English for Teenagers','202947','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(15,1,NULL,'PST-26-015','Della Setiawan','085711101022','081233201358',NULL,'della.setiawan.15@siswa.edua.id','SDN Merdeka 1','SMP Kelas 9','English for Teenagers','210866','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','MINGGUAN','REGULER',8),(16,1,NULL,'PST-26-016','Dhea Rahmawati','085711101095','081233201455',NULL,'dhea.rahmawati.16@siswa.edua.id','SDN Pajajaran 2','SMA Kelas 10','General English','218785','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(17,1,NULL,'PST-26-017','Dimas Pratama','085711101168','081233201552',NULL,'dimas.pratama.17@siswa.edua.id','SMPN 2 Bandung','SMA Kelas 11','General English','226704','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(18,1,NULL,'PST-26-018','Dina Wijaya','085711101241','081233201649',NULL,'dina.wijaya.18@siswa.edua.id','SMPN 5 Bandung','SMA Kelas 12','General English','234623','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(19,1,NULL,'PST-26-019','Eka Nugroho','085711101314','081233201746',NULL,'eka.nugroho.19@siswa.edua.id','SMAN 3 Bandung','SD Kelas 4','English for Children','242542','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(20,1,NULL,'PST-26-020','Elisa Mahendra','085711101387','081233201843',NULL,'elisa.mahendra.20@siswa.edua.id','SMAN 5 Bandung','SD Kelas 5','English for Children','250461','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(21,1,NULL,'PST-26-021','Fadhil Fauzan','085711101460','081233201940',NULL,'fadhil.fauzan.21@siswa.edua.id','SMAN 8 Bandung','SD Kelas 6','English for Children','258380','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(22,1,NULL,'PST-26-022','Fajar Nasution','085711101533','081233202037',NULL,'fajar.nasution.22@siswa.edua.id','SDN Merdeka 1','SMP Kelas 7','English for Teenagers','266299','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(23,1,NULL,'PST-26-023','Fani Setiawan','085711101606','081233202134',NULL,'fani.setiawan.23@siswa.edua.id','SDN Pajajaran 2','SMP Kelas 8','English for Teenagers','274218','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(24,1,NULL,'PST-26-024','Farhan Rahmawati','085711101679','081233202231',NULL,'farhan.rahmawati.24@siswa.edua.id','SMPN 2 Bandung','SMP Kelas 9','English for Teenagers','282137','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(25,1,NULL,'PST-26-025','Fikri Pratama','085711101752','081233202328',NULL,'fikri.pratama.25@siswa.edua.id','SMPN 5 Bandung','SMA Kelas 10','General English','290056','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(26,1,NULL,'PST-26-026','Fitri Wijaya','085711101825','081233202425',NULL,'fitri.wijaya.26@siswa.edua.id','SMAN 3 Bandung','SMA Kelas 11','General English','297975','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(27,1,NULL,'PST-26-027','Galih Nugroho','085711101898','081233202522',NULL,'galih.nugroho.27@siswa.edua.id','SMAN 5 Bandung','SMA Kelas 12','General English','305894','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(28,1,NULL,'PST-26-028','Gita Mahendra','085711101971','081233202619',NULL,'gita.mahendra.28@siswa.edua.id','SMAN 8 Bandung','SD Kelas 4','English for Children','313813','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(29,1,NULL,'PST-26-029','Hana Fauzan','085711102044','081233202716',NULL,'hana.fauzan.29@siswa.edua.id','SDN Merdeka 1','SD Kelas 5','English for Children','321732','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','MINGGUAN','PRIVATE',8),(30,1,NULL,'PST-26-030','Hendra Nasution','085711102117','081233202813',NULL,'hendra.nasution.30@siswa.edua.id','SDN Pajajaran 2','SD Kelas 6','English for Children','329651','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(31,1,NULL,'PST-26-031','Ilham Setiawan','085711102190','081233202910',NULL,'ilham.setiawan.31@siswa.edua.id','SMPN 2 Bandung','SMP Kelas 7','English for Teenagers','337570','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(32,1,NULL,'PST-26-032','Indah Rahmawati','085711102263','081233203007',NULL,'indah.rahmawati.32@siswa.edua.id','SMPN 5 Bandung','SMP Kelas 8','English for Teenagers','345489','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(33,1,NULL,'PST-26-033','Intan Pratama','085711102336','081233203104',NULL,'intan.pratama.33@siswa.edua.id','SMAN 3 Bandung','SMP Kelas 9','English for Teenagers','353408','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(34,1,NULL,'PST-26-034','Iqbal Wijaya','085711102409','081233203201',NULL,'iqbal.wijaya.34@siswa.edua.id','SMAN 5 Bandung','SMA Kelas 10','General English','361327','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(35,1,NULL,'PST-26-035','Irfan Nugroho','085711102482','081233203298',NULL,'irfan.nugroho.35@siswa.edua.id','SMAN 8 Bandung','SMA Kelas 11','General English','369246','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(36,1,NULL,'PST-26-036','Jihan Mahendra','085711102555','081233203395',NULL,'jihan.mahendra.36@siswa.edua.id','SDN Merdeka 1','SMA Kelas 12','General English','377165','aktif','2026-12-22 14:10:39','LEGACY',1,'MANUAL','MINGGUAN','REGULER',8),(37,1,NULL,'PST-26-037','Kamila Fauzan','085711102628','081233203492',NULL,'kamila.fauzan.37@siswa.edua.id','SDN Pajajaran 2','SD Kelas 4','English for Children','385084','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(38,1,NULL,'PST-26-038','Kayla Nasution','085711102701','081233203589',NULL,'kayla.nasution.38@siswa.edua.id','SMPN 2 Bandung','SD Kelas 5','English for Children','393003','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(39,1,NULL,'PST-26-039','Keisha Setiawan','085711102774','081233203686',NULL,'keisha.setiawan.39@siswa.edua.id','SMPN 5 Bandung','SD Kelas 6','English for Children','400922','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(40,1,NULL,'PST-26-040','Kevin Rahmawati','085711102847','081233203783',NULL,'kevin.rahmawati.40@siswa.edua.id','SMAN 3 Bandung','SMP Kelas 7','English for Teenagers','408841','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(41,1,NULL,'PST-26-041','Khansa Pratama','085711102920','081233203880',NULL,'khansa.pratama.41@siswa.edua.id','SMAN 5 Bandung','SMP Kelas 8','English for Teenagers','416760','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(42,1,NULL,'PST-26-042','Laila Wijaya','085711102993','081233203977',NULL,'laila.wijaya.42@siswa.edua.id','SMAN 8 Bandung','SMP Kelas 9','English for Teenagers','424679','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(43,1,NULL,'PST-26-043','Laras Nugroho','085711103066','081233204074',NULL,'laras.nugroho.43@siswa.edua.id','SDN Merdeka 1','SMA Kelas 10','General English','432598','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(44,1,NULL,'PST-26-044','Lutfi Mahendra','085711103139','081233204171',NULL,'lutfi.mahendra.44@siswa.edua.id','SDN Pajajaran 2','SMA Kelas 11','General English','440517','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(45,1,NULL,'PST-26-045','Mahendra Fauzan','085711103212','081233204268',NULL,'mahendra.fauzan.45@siswa.edua.id','SMPN 2 Bandung','SMA Kelas 12','General English','448436','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(46,1,NULL,'PST-26-046','Mawar Nasution','085711103285','081233204365',NULL,'mawar.nasution.46@siswa.edua.id','SMPN 5 Bandung','SD Kelas 4','English for Children','456355','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(47,1,NULL,'PST-26-047','Maya Setiawan','085711103358','081233204462',NULL,'maya.setiawan.47@siswa.edua.id','SMAN 3 Bandung','SD Kelas 5','English for Children','464274','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(48,1,NULL,'PST-26-048','Melati Rahmawati','085711103431','081233204559',NULL,'melati.rahmawati.48@siswa.edua.id','SMAN 5 Bandung','SD Kelas 6','English for Children','472193','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(49,1,NULL,'PST-26-049','Miftah Pratama','085711103504','081233204656',NULL,'miftah.pratama.49@siswa.edua.id','SMAN 8 Bandung','SMP Kelas 7','English for Teenagers','480112','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(50,1,NULL,'PST-26-050','Nabila Wijaya','085711103577','081233204753',NULL,'nabila.wijaya.50@siswa.edua.id','SDN Merdeka 1','SMP Kelas 8','English for Teenagers','488031','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','PER_SEMESTER','REGULER',8),(51,1,NULL,'PST-26-051','Nadia Nugroho','085711103650','081233204850',NULL,'nadia.nugroho.51@siswa.edua.id','SDN Pajajaran 2','SMP Kelas 9','English for Teenagers','495950','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(52,1,NULL,'PST-26-052','Naufal Mahendra','085711103723','081233204947',NULL,'naufal.mahendra.52@siswa.edua.id','SMPN 2 Bandung','SMA Kelas 10','General English','503869','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(53,1,NULL,'PST-26-053','Nayra Fauzan','085711103796','081233205044',NULL,'nayra.fauzan.53@siswa.edua.id','SMPN 5 Bandung','SMA Kelas 11','General English','511788','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(54,1,NULL,'PST-26-054','Nisa Nasution','085711103869','081233205141',NULL,'nisa.nasution.54@siswa.edua.id','SMAN 3 Bandung','SMA Kelas 12','General English','519707','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(55,1,NULL,'PST-26-055','Novita Setiawan','085711103942','081233205238',NULL,'novita.setiawan.55@siswa.edua.id','SMAN 5 Bandung','SD Kelas 4','English for Children','527626','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(56,1,NULL,'PST-26-056','Nurul Rahmawati','085711104015','081233205335',NULL,'nurul.rahmawati.56@siswa.edua.id','SMAN 8 Bandung','SD Kelas 5','English for Children','535545','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(57,1,NULL,'PST-26-057','Oki Pratama','085711104088','081233205432',NULL,'oki.pratama.57@siswa.edua.id','SDN Merdeka 1','SD Kelas 6','English for Children','543464','aktif','2026-12-22 14:10:39','LEGACY',1,'MANUAL','MINGGUAN','PRIVATE',8),(58,1,NULL,'PST-26-058','Pandu Wijaya','085711104161','081233205529',NULL,'pandu.wijaya.58@siswa.edua.id','SDN Pajajaran 2','SMP Kelas 7','English for Teenagers','551383','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(59,1,NULL,'PST-26-059','Putra Nugroho','085711104234','081233205626',NULL,'putra.nugroho.59@siswa.edua.id','SMPN 2 Bandung','SMP Kelas 8','English for Teenagers','559302','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(60,1,NULL,'PST-26-060','Putri Mahendra','085711104307','081233205723',NULL,'putri.mahendra.60@siswa.edua.id','SMPN 5 Bandung','SMP Kelas 9','English for Teenagers','567221','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(61,1,NULL,'PST-26-061','Qory Fauzan','085711104380','081233205820',NULL,'qory.fauzan.61@siswa.edua.id','SMAN 3 Bandung','SMA Kelas 10','General English','575140','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(62,1,NULL,'PST-26-062','Rafi Nasution','085711104453','081233205917',NULL,'rafi.nasution.62@siswa.edua.id','SMAN 5 Bandung','SMA Kelas 11','General English','583059','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(63,1,NULL,'PST-26-063','Rahma Setiawan','085711104526','081233206014',NULL,'rahma.setiawan.63@siswa.edua.id','SMAN 8 Bandung','SMA Kelas 12','General English','590978','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(64,2,NULL,'CB1-26-001','Raka Permana','085722104599','081244206111',NULL,'raka.permana.64@siswa.edua.id','SDN Buah Batu 1','SD Kelas 4','English for Children','598897','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(65,2,NULL,'CB1-26-002','Rama Ramadhani','085722104672','081244206208',NULL,'rama.ramadhani.65@siswa.edua.id','SDN Antapani 3','SD Kelas 5','English for Children','606816','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(66,2,NULL,'CB1-26-003','Rani Lestari','085722104745','081244206305',NULL,'rani.lestari.66@siswa.edua.id','SMPN 13 Bandung','SD Kelas 6','English for Children','614735','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(67,2,NULL,'CB1-26-004','Rara Hakim','085722104818','081244206402',NULL,'rara.hakim.67@siswa.edua.id','SMPN 28 Bandung','SMP Kelas 7','English for Teenagers','622654','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(68,2,NULL,'CB1-26-005','Rasyid Putri','085722104891','081244206499',NULL,'rasyid.putri.68@siswa.edua.id','SMAN 20 Bandung','SMP Kelas 8','English for Teenagers','630573','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(69,2,NULL,'CB1-26-006','Ratna Kurniawan','085722104964','081244206596',NULL,'ratna.kurniawan.69@siswa.edua.id','SMAN 22 Bandung','SMP Kelas 9','English for Teenagers','638492','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(70,2,NULL,'CB1-26-007','Rayhan Suryani','085722105037','081244206693',NULL,'rayhan.suryani.70@siswa.edua.id','SMKN 4 Bandung','SMA Kelas 10','General English','646411','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(71,2,NULL,'CB1-26-008','Reza Saputra','085722105110','081244206790',NULL,'reza.saputra.71@siswa.edua.id','SDN Buah Batu 1','SMA Kelas 11','General English','654330','aktif','2026-12-22 14:10:39','LEGACY',1,'MANUAL','MINGGUAN','REGULER',8),(72,2,NULL,'CB1-26-009','Rian Permana','085722105183','081244206887',NULL,'rian.permana.72@siswa.edua.id','SDN Antapani 3','SMA Kelas 12','General English','662249','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(73,2,NULL,'CB1-26-010','Rifqi Ramadhani','085722105256','081244206984',NULL,'rifqi.ramadhani.73@siswa.edua.id','SMPN 13 Bandung','SD Kelas 4','English for Children','670168','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(74,2,NULL,'CB1-26-011','Rika Lestari','085722105329','081244207081',NULL,'rika.lestari.74@siswa.edua.id','SMPN 28 Bandung','SD Kelas 5','English for Children','678087','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(75,2,NULL,'CB1-26-012','Rina Hakim','085722105402','081244207178',NULL,'rina.hakim.75@siswa.edua.id','SMAN 20 Bandung','SD Kelas 6','English for Children','686006','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(76,2,NULL,'CB1-26-013','Rizki Putri','085722105475','081244207275',NULL,'rizki.putri.76@siswa.edua.id','SMAN 22 Bandung','SMP Kelas 7','English for Teenagers','693925','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(77,2,NULL,'CB1-26-014','Rizky Kurniawan','085722105548','081244207372',NULL,'rizky.kurniawan.77@siswa.edua.id','SMKN 4 Bandung','SMP Kelas 8','English for Teenagers','701844','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(78,2,NULL,'CB1-26-015','Sabila Suryani','085722105621','081244207469',NULL,'sabila.suryani.78@siswa.edua.id','SDN Buah Batu 1','SMP Kelas 9','English for Teenagers','709763','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','PER_SEMESTER','REGULER',8),(79,2,NULL,'CB1-26-016','Salma Saputra','085722105694','081244207566',NULL,'salma.saputra.79@siswa.edua.id','SDN Antapani 3','SMA Kelas 10','General English','717682','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(80,2,NULL,'CB1-26-017','Salsabila Permana','085722105767','081244207663',NULL,'salsabila.permana.80@siswa.edua.id','SMPN 13 Bandung','SMA Kelas 11','General English','725601','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(81,2,NULL,'CB1-26-018','Sandi Ramadhani','085722105840','081244207760',NULL,'sandi.ramadhani.81@siswa.edua.id','SMPN 28 Bandung','SMA Kelas 12','General English','733520','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(82,2,NULL,'CB1-26-019','Sarah Lestari','085722105913','081244207857',NULL,'sarah.lestari.82@siswa.edua.id','SMAN 20 Bandung','SD Kelas 4','English for Children','741439','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(83,2,NULL,'CB1-26-020','Sari Hakim','085722105986','081244207954',NULL,'sari.hakim.83@siswa.edua.id','SMAN 22 Bandung','SD Kelas 5','English for Children','749358','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(84,2,NULL,'CB1-26-021','Satria Putri','085722106059','081244208051',NULL,'satria.putri.84@siswa.edua.id','SMKN 4 Bandung','SD Kelas 6','English for Children','757277','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(85,2,NULL,'CB1-26-022','Selvi Kurniawan','085722106132','081244208148',NULL,'selvi.kurniawan.85@siswa.edua.id','SDN Buah Batu 1','SMP Kelas 7','English for Teenagers','765196','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(86,2,NULL,'CB1-26-023','Shafa Suryani','085722106205','081244208245',NULL,'shafa.suryani.86@siswa.edua.id','SDN Antapani 3','SMP Kelas 8','English for Teenagers','773115','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(87,2,NULL,'CB1-26-024','Siti Saputra','085722106278','081244208342',NULL,'siti.saputra.87@siswa.edua.id','SMPN 13 Bandung','SMP Kelas 9','English for Teenagers','781034','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(88,2,NULL,'CB1-26-025','Syifa Permana','085722106351','081244208439',NULL,'syifa.permana.88@siswa.edua.id','SMPN 28 Bandung','SMA Kelas 10','General English','788953','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(89,2,NULL,'CB1-26-026','Taufik Ramadhani','085722106424','081244208536',NULL,'taufik.ramadhani.89@siswa.edua.id','SMAN 20 Bandung','SMA Kelas 11','General English','796872','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(90,2,NULL,'CB1-26-027','Tiara Lestari','085722106497','081244208633',NULL,'tiara.lestari.90@siswa.edua.id','SMAN 22 Bandung','SMA Kelas 12','General English','804791','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(91,2,NULL,'CB1-26-028','Tio Hakim','085722106570','081244208730',NULL,'tio.hakim.91@siswa.edua.id','SMKN 4 Bandung','SD Kelas 4','English for Children','812710','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','REGULER',8),(92,2,NULL,'CB1-26-029','Tari Putri','085722106643','081244208827',NULL,'tari.putri.92@siswa.edua.id','SDN Buah Batu 1','SD Kelas 5','English for Children','820629','aktif','2026-12-22 14:10:39','LEGACY',1,'MANUAL','MINGGUAN','REGULER',8),(93,2,NULL,'CB1-26-030','Umar Kurniawan','085722106716','081244208924',NULL,'umar.kurniawan.93@siswa.edua.id','SDN Antapani 3','SD Kelas 6','English for Children','828548','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(94,2,NULL,'CB1-26-031','Vina Suryani','085722106789','081244209021',NULL,'vina.suryani.94@siswa.edua.id','SMPN 13 Bandung','SMP Kelas 7','English for Teenagers','836467','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','PER_SEMESTER','REGULER',8),(95,2,NULL,'CB1-26-032','Wahyu Saputra','085722106862','081244209118',NULL,'wahyu.saputra.95@siswa.edua.id','SMPN 28 Bandung','SMP Kelas 8','English for Teenagers','844386','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(96,2,NULL,'CB1-26-033','Wulan Permana','085722106935','081244209215',NULL,'wulan.permana.96@siswa.edua.id','SMAN 20 Bandung','SMP Kelas 9','English for Teenagers','852305','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','REGULER',8),(97,2,NULL,'CB1-26-034','Yogi Ramadhani','085722107008','081244209312',NULL,'yogi.ramadhani.97@siswa.edua.id','SMAN 22 Bandung','SMA Kelas 10','General English','860224','aktif','2026-12-22 14:10:39','LEGACY',1,'AKHIR_BULAN','MINGGUAN','PRIVATE',8),(98,2,NULL,'CB1-26-035','Yuda Lestari','085722107081','081244209409',NULL,'yuda.lestari.98@siswa.edua.id','SMKN 4 Bandung','SMA Kelas 11','General English','868143','aktif','2026-12-22 14:10:39','NEW',0,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(99,2,NULL,'CB1-26-036','Zahra Hakim','085722107154','081244209506',NULL,'zahra.hakim.99@siswa.edua.id','SDN Buah Batu 1','SMA Kelas 12','General English','876062','aktif','2026-12-22 14:10:39','NEW',0,'MANUAL','MINGGUAN','REGULER',8),(100,2,NULL,'CB1-26-037','Zaki Putri','085722107227','081244209603',NULL,'zaki.putri.100@siswa.edua.id','SDN Antapani 3','SD Kelas 4','English for Children','883981','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(101,2,NULL,'CB1-26-038','Zalfa Kurniawan','085722107300','081244209700',NULL,'zalfa.kurniawan.101@siswa.edua.id','SMPN 13 Bandung','SD Kelas 5','English for Children','891900','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','MINGGUAN','PRIVATE',8),(102,2,NULL,'CB1-26-039','Zidan Suryani','085722107373','081244209797',NULL,'zidan.suryani.102@siswa.edua.id','SMPN 28 Bandung','SD Kelas 6','English for Children','899819','aktif','2026-12-22 14:10:39','LEGACY',1,'AWAL_BULAN','PER_SEMESTER','REGULER',8),(103,2,NULL,'CB1-26-040','Zulfa Saputra','085722107446','081244209894',NULL,'zulfa.saputra.103@siswa.edua.id','SMAN 20 Bandung','SMP Kelas 7','English for Teenagers','907738','aktif','2026-12-22 14:10:39','NEW',0,'AKHIR_BULAN','MINGGUAN','REGULER',8),(104,1,NULL,'EDUA-265786','momon','088233078885','kiman',NULL,'nowoabi100@gmail.com',NULL,'SD / MI','General English','12345','aktif','2026-12-24 12:27:35','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8),(105,1,13,'EDUA-267824','alma','085876569441','dwi',NULL,NULL,NULL,'SD / MI','General English','12345','aktif','2026-12-24 14:17:03','NEW',0,'AWAL_BULAN','MINGGUAN','REGULER',8);
/*!40000 ALTER TABLE `siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sumber_prospek`
--

DROP TABLE IF EXISTS `sumber_prospek`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sumber_prospek` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(80) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sumber_prospek`
--

LOCK TABLES `sumber_prospek` WRITE;
/*!40000 ALTER TABLE `sumber_prospek` DISABLE KEYS */;
/*!40000 ALTER TABLE `sumber_prospek` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tagihan`
--

DROP TABLE IF EXISTS `tagihan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tagihan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nomor_tagihan` varchar(40) NOT NULL,
  `siswa_id` int(10) unsigned NOT NULL,
  `pendaftaran_id` bigint(20) unsigned DEFAULT NULL,
  `total_tagihan` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_dibayar` decimal(15,2) NOT NULL DEFAULT 0.00,
  `jatuh_tempo` date NOT NULL,
  `status` enum('belum_lunas','sebagian','lunas','kadaluarsa','batal') NOT NULL DEFAULT 'belum_lunas',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `periode_bulan` varchar(7) DEFAULT NULL,
  `jumlah_hadir` int(11) NOT NULL DEFAULT 0,
  `kuota_paket` int(11) NOT NULL DEFAULT 8,
  `extra_session` int(11) NOT NULL DEFAULT 0,
  `extra_charge` decimal(12,2) NOT NULL DEFAULT 0.00,
  `catatan_tagihan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nomor_tagihan` (`nomor_tagihan`),
  KEY `fk_tagihan_cabang` (`cabang_id`),
  KEY `fk_tagihan_siswa` (`siswa_id`),
  KEY `fk_tagihan_daftar` (`pendaftaran_id`),
  CONSTRAINT `fk_tagihan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_tagihan_daftar` FOREIGN KEY (`pendaftaran_id`) REFERENCES `pendaftaran_paket` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_tagihan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tagihan`
--

LOCK TABLES `tagihan` WRITE;
/*!40000 ALTER TABLE `tagihan` DISABLE KEYS */;
/*!40000 ALTER TABLE `tagihan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tahun_ajaran`
--

DROP TABLE IF EXISTS `tahun_ajaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tahun_ajaran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `label` varchar(30) NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `tanggal_selesai` date NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_tahun` (`cabang_id`,`label`),
  CONSTRAINT `fk_ta_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tahun_ajaran`
--

LOCK TABLES `tahun_ajaran` WRITE;
/*!40000 ALTER TABLE `tahun_ajaran` DISABLE KEYS */;
INSERT INTO `tahun_ajaran` VALUES (1,1,'2027','2027-07-01','2028-06-30',1,'2026-12-24 13:11:02');
/*!40000 ALTER TABLE `tahun_ajaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tutor`
--

DROP TABLE IF EXISTS `tutor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tutor` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `nip` varchar(30) NOT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `status_kepegawaian` enum('tetap','kontrak','tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
  `tarif_per_sesi` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `cohort_type` enum('LEGACY','NEW') NOT NULL DEFAULT 'NEW',
  `is_legacy` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nip` (`nip`),
  KEY `fk_tutor_cabang` (`cabang_id`),
  KEY `fk_tutor_pengguna` (`pengguna_id`),
  CONSTRAINT `fk_tutor_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_tutor_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tutor`
--

LOCK TABLES `tutor` WRITE;
/*!40000 ALTER TABLE `tutor` DISABLE KEYS */;
INSERT INTO `tutor` VALUES (1,1,2,'TTR-PST-01','Raka Pratama, S.Pd.','081220010001','raka.pusat@edua.id','tetap',100000.00,1,'2026-12-22 14:10:38','LEGACY',1),(2,1,3,'TTR-PST-02','Nadia Kusuma, M.Pd.','081220010002','nadia.pusat@edua.id','tetap',110000.00,1,'2026-12-22 14:10:38','NEW',0),(3,1,4,'TTR-PST-03','Dimas Wijaya, S.Si.','081220010003','dimas.pusat@edua.id','kontrak',95000.00,1,'2026-12-22 14:10:38','LEGACY',1),(4,1,5,'TTR-PST-04','Aulia Putri, S.S.','081220010004','aulia.pusat@edua.id','tidak_tetap',85000.00,1,'2026-12-22 14:10:39','NEW',0),(5,1,6,'TTR-PST-05','Bagus Santoso, S.T.','081220010005','bagus.pusat@edua.id','tetap',115000.00,1,'2026-12-22 14:10:39','NEW',0),(6,1,7,'TTR-PST-06','Citra Lestari, M.Si.','081220010006','citra.pusat@edua.id','kontrak',105000.00,1,'2026-12-22 14:10:39','LEGACY',1),(7,2,8,'TTR-CB1-01','Fajar Nugroho, S.Mat.','081320020001','fajar.cbg1@edua.id','tetap',95000.00,1,'2026-12-22 14:10:39','LEGACY',1),(8,2,9,'TTR-CB1-02','Siti Rahmawati, S.Pd.','081320020002','siti.cbg1@edua.id','tetap',105000.00,1,'2026-12-22 14:10:39','NEW',0),(9,2,10,'TTR-CB1-03','Hendra Permana, S.Pd.','081320020003','hendra.cbg1@edua.id','kontrak',90000.00,1,'2026-12-22 14:10:39','LEGACY',1),(10,2,11,'TTR-CB1-04','Melati Puspita, S.Si.','081320020004','melati.cbg1@edua.id','tidak_tetap',85000.00,1,'2026-12-22 14:10:39','NEW',0),(11,2,12,'TTR-CB1-05','Reza Fauzan, M.Pd.','081320020005','reza.cbg1@edua.id','tetap',110000.00,1,'2026-12-22 14:10:39','NEW',0);
/*!40000 ALTER TABLE `tutor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ulasan_sesi`
--

DROP TABLE IF EXISTS `ulasan_sesi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ulasan_sesi` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sesi_id` bigint(20) unsigned DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `tutor_id` int(10) unsigned DEFAULT NULL,
  `arah_ulasan` enum('siswa_ke_tutor','tutor_ke_siswa') NOT NULL DEFAULT 'tutor_ke_siswa',
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `komentar` text NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_ulasan_sesi` (`sesi_id`),
  KEY `fk_ulasan_siswa` (`siswa_id`),
  KEY `fk_ulasan_tutor` (`tutor_id`),
  CONSTRAINT `fk_ulasan_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_tutor` FOREIGN KEY (`tutor_id`) REFERENCES `tutor` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ulasan_sesi`
--

LOCK TABLES `ulasan_sesi` WRITE;
/*!40000 ALTER TABLE `ulasan_sesi` DISABLE KEYS */;
/*!40000 ALTER TABLE `ulasan_sesi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wa_blast_logs`
--

DROP TABLE IF EXISTS `wa_blast_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `wa_blast_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `siswa_id` int(11) DEFAULT NULL,
  `no_tujuan` varchar(40) NOT NULL,
  `kategori` varchar(40) NOT NULL DEFAULT 'UMUM',
  `isi_pesan` text NOT NULL,
  `dikirim_oleh` int(11) DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wa_blast_logs`
--

LOCK TABLES `wa_blast_logs` WRITE;
/*!40000 ALTER TABLE `wa_blast_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `wa_blast_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wa_templates`
--

DROP TABLE IF EXISTS `wa_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `wa_templates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kode` varchar(60) NOT NULL,
  `nama_template` varchar(120) NOT NULL,
  `kategori` enum('TAGIHAN','JADWAL','ABSENSI','UMUM') NOT NULL DEFAULT 'UMUM',
  `isi_pesan` text NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `diperbarui_pada` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wa_templates`
--

LOCK TABLES `wa_templates` WRITE;
/*!40000 ALTER TABLE `wa_templates` DISABLE KEYS */;
INSERT INTO `wa_templates` VALUES (1,'TAGIHAN_AWAL_BULAN','Pengingat Tagihan Awal Bulan','TAGIHAN','Pemberitahuan Pembayaran\n\nMenginformasikan untuk kelas bulan Desember 2026:\n\nNama Siswa: {{nama_siswa}}\nRincian: {{total_sesi}}x pertemuan = Rp{{nominal_tagihan}}\nTotal Tagihan: Rp{{nominal_tagihan}}\n\nNB: Dimohon melakukan pembayaran sebelum tanggal 15 Desember 2026.\n\nPembayaran dapat dilakukan melalui transfer ke:\n\nBRI: 000401002213562 (a.n. EDU A)\nBank Mandiri: 1800001250119 (a.n. SETIA ROMADLON)\n\nAtau dapat dibayarkan langsung di kantor Edu A.\n\nDemikian pemberitahuan dari kami. Atas perhatiannya, kami mengucapkan terima kasih.',1,'2026-12-24 18:48:06'),(2,'TAGIHAN_AKHIR_BULAN','Pengingat Tagihan Akhir Bulan & Extra Sesi','TAGIHAN','Pemberitahuan Pembayaran\n\nMenginformasikan untuk kelas bulan Desember 2026:\n\nNama Siswa: {{nama_siswa}}\nRincian: {{total_sesi}}x pertemuan = Rp{{nominal_tagihan}}\nTotal Tagihan: Rp{{nominal_tagihan}}\n\nNB: Dimohon melakukan pembayaran sebelum tanggal 15 Desember 2026.\n\nPembayaran dapat dilakukan melalui transfer ke:\n\nBRI: 000401002213562 (a.n. EDU A)\nBank Mandiri: 1800001250119 (a.n. SETIA ROMADLON)\n\nAtau dapat dibayarkan langsung di kantor Edu A.\n\nDemikian pemberitahuan dari kami. Atas perhatiannya, kami mengucapkan terima kasih.',1,'2026-12-24 18:48:06'),(3,'PENGINGAT_JADWAL','Pengingat Jadwal Kelas Terdekat','JADWAL','Selamat siang,\n\nIzin mengingatkan, hari ini ananda {{nama_siswa}}  ada kelas pukul {{jam_kelas}}.\n\nTerima kasih.',1,'2026-12-24 23:16:56'),(4,'TINDAK_LANJUT_ABSENSI','Tindak Lanjut Siswa Tidak Hadir / Alpa','ABSENSI','Halo Bapak/Ibu {{nama_ortu}}, kami informasikan bahwa ananda {{nama_siswa}} ({{jenjang}}) berstatus {{status_absen}} pada sesi hari ini. Boleh kami tahu kendala atau kabarnya? Terima kasih.',1,'2026-12-22 20:35:17'),(5,'TAGIHAN_AKHIR_BULAN_REGULER','Pengingat Tagihan Akhir Bulan (Tanpa Extra Sesi)','TAGIHAN','Pemberitahuan Pembayaran\n\nMenginformasikan untuk kelas akhir bulan Desember 2026:\n\nNama Siswa: {{nama_siswa}}\nRincian: {{total_sesi}}x pertemuan = Rp{{nominal_tagihan}}\nTotal Tagihan: Rp{{nominal_tagihan}}\n\nNB: Dimohon melakukan pembayaran sebelum akhir bulan.\n\nPembayaran dapat dilakukan melalui transfer ke:\nBRI: 000401002213562 (a.n. EDU A)\nBank Mandiri: 1800001250119 (a.n. SETIA ROMADLON)\n\nAtau dapat dibayarkan langsung di kantor Edu A.\n\nDemikian pemberitahuan dari kami. Atas perhatiannya, kami mengucapkan terima kasih.',1,'2026-12-24 23:20:11');
/*!40000 ALTER TABLE `wa_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'edua_management'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-25 10:26:23
