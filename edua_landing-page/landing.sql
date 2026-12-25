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
('umum', '{"namaBrand":"EduA Indonesia","tagline":"Bimbingan Belajar SD, SMP, SMA, Mahasiswa & Umum","logoUrl":"/images/logo-edua.png","faviconUrl":"","skipLinkTeks":"Lewati ke konten utama"}'),
('tema', '{"primaryColor":"#142d88","primaryDark":"#0f2167","accentColor":"#e31e24","btnStart":"#142d88","btnEnd":"#1e40af","btnText":"#ffffff","waveLeft":"#dbeafe","waveRight":"#fee2e2"}'),
('header', '{"navItems":[{"label":"Program","href":"#program"},{"label":"Keunggulan","href":"#fitur"},{"label":"Tentang","href":"#tentang"},{"label":"Visi & Misi","href":"#visi-misi"},{"label":"Tutor","href":"#tutor"},{"label":"Galeri","href":"#galeri"},{"label":"Kontak","href":"#kontak"}],"loginTeks":"Masuk","loginLink":"/login","menuBukaTeks":"Menu","menuTutupTeks":"Tutup"}'),
('hero', '{"eyebrow":"SD · SMP · SMA · Mahasiswa · Umum & Pegawai","judul":"Belajar bareng tutor terbaik. Nilai naik, makin percaya diri.","subjudul":"Bimbingan belajar tatap muka dan online untuk siswa SD, SMP, SMA, mahasiswa, hingga karyawan & umum. Dibimbing tutor ramah dengan jadwal fleksibel.","badgeList":["Tutor Sabar & Berpengalaman","Privat & Kelompok Kecil","Tatap Muka atau Online"],"gambarHeroUrl":"/images/hero-bimbel.jpg","modeKartuKanan":"preview","judulKartuPreview":"Daftar Kelas Trial Gratis","subjudulKartuPreview":"Pilih jenjang belajar dan jadwal yang paling nyaman untukmu.","labelNama":"Nama kamu","placeholderNama":"Nama kamu (opsional)","tombolKonsultasiTeks":"Konsultasi Gratis","waPesanKonsultasi":"Saya ingin berkonsultasi tentang program belajar. Boleh dibantu informasi jenjang, jadwal, dan biayanya?","galeriJudul":"Suasana belajar di {brand}","galeriHint":"Geser atau klik foto untuk memperbesar","ratingTeks":"4.9/5 rating siswa","kataPenghubung":"bersama"}'),
('tombol', '{"navTeks":"Daftar Sekarang","navLink":"/daftar","navBg":"#142d88","navText":"#ffffff","ctaUtamaTeks":"Daftar Kelas Trial","ctaUtamaLink":"/daftar","ctaUtamaTampil":true,"ctaSekunderTeks":"Lihat Program","ctaSekunderLink":"#program","ctaSekunderTampil":true,"ctaSekunderBg":"#ffffff","ctaSekunderText":"#0f172a","ctaSekunderBorder":"#e2e8f0"}'),
('tentang', '{"eyebrow":"TENTANG EDUA INDONESIA","judul":"Teman Belajar Terpercaya dari SD hingga Dunia Kerja","deskripsi":"EduA Indonesia adalah lembaga bimbingan belajar yang menghadirkan tutor-tutor berpengalaman, komunikatif, dan sabar untuk mendampingi setiap proses belajar siswa.","paragraf2":"Kami percaya setiap peserta belajar punya gaya dan ritme masing-masing. Karena itu, kelas dirancang fleksibel — tersedia pilihan privat 1-on-1, kelompok kecil, tatap muka di cabang maupun rumah, serta kelas online interaktif.","gambarUrl":"/images/program-sma-utbk.jpg","avatarUrls":["/images/program-sma-utbk.jpg","/images/program-mahasiswa-umum.jpg","/images/hero-bimbel.jpg"],"orbitLabel":"Orbit Belajar EduA","ratingTeks":"4.9/5 Rating","poinKeunggulan":["Tersedia untuk SD, SMP, SMA, Mahasiswa & Umum/Pegawai","Tutor terseleksi, ramah, dan menguasai materi","Laporan perkembangan belajar rutin untuk orang tua","Jadwal belajar fleksibel bisa request jam & hari"]}'),
('visi_misi', '{"eyebrow":"VISI & MISI","judulSection":"Komitmen Kami untuk Masa Depan Pelajar Indonesia","visiJudul":"Visi Kami","visiIsi":"Menjadi bimbingan belajar pilihan utama keluarga dan profesional Indonesia yang mencetak generasi cerdas, percaya diri, dan siap menghadapi tantangan akademik maupun karier.","visiBadge":"Arah & Tujuan","visiPenutup":"EduA Indonesia","misiJudul":"Misi Kami","misiBadge":"Langkah Nyata","misiList":["Menghadirkan tutor berkualitas yang mengajar dengan sabar, menyenangkan, dan mudah dipahami.","Menyediakan program belajar terstruktur untuk jenjang SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai.","Memberikan fleksibilitas waktu, tempat, dan metode belajar sesuai kebutuhan setiap peserta.","Mendampingi peningkatan nilai rapor, kelulusan ujian, UTBK/SNBT, dan kompetensi kerja secara nyata."]}'),
('statistik', '{"items":[{"angka":"5.000+","label":"Siswa & Alumni"},{"angka":"180+","label":"Tutor Aktif"},{"angka":"95%","label":"Siswa Naik Nilai"},{"angka":"45+","label":"Area & Cabang"}]}'),
('logo_klien', '{"judulPrefix":"Dipercaya talenta dari","judulHighlight":"+5.000","judulSuffix":"alumni yang kini berkarier di","catatan":"Logo dan nama brand adalah milik masing-masing perusahaan","items":[{"nama":"Google","huruf":"G","warna":"#4285F4","hoverColor":"#4285F4","logoUrl":""},{"nama":"Tokopedia","huruf":"T","warna":"#03AC0E","hoverColor":"#03AC0E","logoUrl":""},{"nama":"Gojek","huruf":"G","warna":"#00AA13","hoverColor":"#00AA13","logoUrl":""},{"nama":"Bank Mandiri","huruf":"M","warna":"#003D79","hoverColor":"#003D79","logoUrl":""},{"nama":"Telkom Indonesia","huruf":"T","warna":"#E4002B","hoverColor":"#E4002B","logoUrl":""},{"nama":"Pertamina","huruf":"P","warna":"#0072BC","hoverColor":"#0072BC","logoUrl":""},{"nama":"Shopee","huruf":"S","warna":"#EE4D2D","hoverColor":"#EE4D2D","logoUrl":""},{"nama":"Traveloka","huruf":"T","warna":"#0064D2","hoverColor":"#0064D2","logoUrl":""},{"nama":"BCA","huruf":"B","warna":"#0060AF","hoverColor":"#0060AF","logoUrl":""},{"nama":"BRI","huruf":"B","warna":"#00529C","hoverColor":"#00529C","logoUrl":""},{"nama":"Unilever","huruf":"U","warna":"#1F36C7","hoverColor":"#1F36C7","logoUrl":""},{"nama":"XL Axiata","huruf":"X","warna":"#0075C9","hoverColor":"#0075C9","logoUrl":""}]}'),
('program', '{"judul":"Pilih Program Belajar","judulAksen":"Sesuai Jenjang Pendidikanmu","konsultasiTeks":"Konsultasi","konsultasiWaMessage":"Halo EduA Indonesia, saya ingin berkonsultasi tentang program belajar yang tersedia.","items":[{"id":"sd-smp","label":"SD & SMP","gambarUrl":"/images/program-sd-smp.jpg","gambarAlt":"Tutor EduA membimbing siswa SD dan SMP","levelNote":"Kelas 1–6 SD & 7–9 SMP","tags":["Calistung","Matematika","IPA","Bahasa Inggris"],"ctaLabel":"Daftar SD & SMP","waMessage":"Halo EduA Indonesia, saya ingin mendaftar program SD & SMP. Boleh dibantu informasi kelas dan jadwalnya?","cards":[{"badge":"Konsep","judul":"Belajar sambil bermain","deskripsi":"Konsep dasar dijelaskan lewat alat peraga, permainan, dan cerita agar anak tidak cepat bosan.","footerIcon":"sparkles","footerTeks":"Metode visual & interaktif · SD & SMP"},{"badge":"Pendampingan","judul":"Pendampingan PR harian","deskripsi":"Tutor membimbing tugas sekolah langkah demi langkah agar anak paham prosesnya, bukan sekadar jawaban.","footerIcon":"bookOpen","footerTeks":"Langkah demi langkah · Privat & kelompok"},{"badge":"Latihan","judul":"Latihan bertahap & kuis","deskripsi":"Soal disusun dari mudah ke sulit, lalu ditutup kuis singkat 10 menit untuk mengukur pemahaman.","footerIcon":"target","footerTeks":"Evaluasi harian · Siap ulangan"},{"badge":"Laporan","judul":"Laporan untuk orang tua","deskripsi":"Ringkasan progres belajar dan catatan tutor dikirim rutin tiap pekan agar orang tua mudah memantau.","footerIcon":"users","footerTeks":"Update mingguan · WhatsApp Orang Tua"}]},{"id":"sma-utbk","label":"SMA & UTBK","gambarUrl":"/images/program-sma-utbk.jpg","gambarAlt":"Tutor EduA mengajar siswa SMA persiapan UTBK","levelNote":"Kelas 10–12 SMA & SNBT","tags":["Matematika","Fisika","Kimia","Ekonomi","UTBK"],"ctaLabel":"Daftar SMA & UTBK","waMessage":"Halo EduA Indonesia, saya ingin mendaftar program SMA & UTBK. Boleh dibantu informasi kelas dan jadwalnya?","cards":[{"badge":"Materi","judul":"Pendalaman mapel jurusan","deskripsi":"Penguasaan Matematika, Fisika, Kimia, Ekonomi, dan Bahasa Inggris sesuai kurikulum sekolah.","footerIcon":"bookOpen","footerTeks":"Sesuai jurusan · Kelas 10–12"},{"badge":"Simulasi","judul":"Tryout berwaktu SNBT","deskripsi":"Simulasi UTBK/SNBT dengan durasi asli, dilengkapi pembahasan tuntas setiap nomor soal.","footerIcon":"clock","footerTeks":"Skor & analisis · Pembahasan lengkap"},{"badge":"Strategi","judul":"Strategi pengerjaan soal","deskripsi":"Latihan prioritas soal, teknik eliminasi jawaban, dan manajemen waktu saat ujian berlangsung.","footerIcon":"target","footerTeks":"Taktik ujian · Efisiensi waktu"},{"badge":"Arahan","judul":"Konsultasi jurusan & PTN","deskripsi":"Pemetaan peluang lolos dan penentuan target kampus impian berdasarkan tren hasil tryout.","footerIcon":"compass","footerTeks":"Rekomendasi PTN · Pendampingan intensif"}]},{"id":"kuliah-umum","label":"Kuliah & Umum","gambarUrl":"/images/program-mahasiswa-umum.jpg","gambarAlt":"Tutor EduA berdiskusi dengan mahasiswa dan karyawan","levelNote":"Mahasiswa, Karyawan & Umum","tags":["TOEFL","Excel","CPNS","Public Speaking"],"ctaLabel":"Daftar Kuliah & Umum","waMessage":"Halo EduA Indonesia, saya ingin mendaftar program Kuliah & Umum. Boleh dibantu informasi kelas dan jadwalnya?","cards":[{"badge":"Personal","judul":"Mentoring 1-on-1","deskripsi":"Materi disusun fleksibel sesuai kebutuhan spesifik: mata kuliah, tugas akhir, atau skill kerja.","footerIcon":"user","footerTeks":"Kurikulum custom · Fokus tujuanmu"},{"badge":"Praktik","judul":"Studi kasus & praktik nyata","deskripsi":"Belajar langsung lewat kasus kerja: Excel, analisis data, presentasi, hingga business writing.","footerIcon":"laptop","footerTeks":"Skill aplikatif · Siap pakai di kantor"},{"badge":"Sertifikasi","judul":"Persiapan tes & karier","deskripsi":"Latihan intensif TOEFL/IELTS, seleksi CPNS/BUMN, serta simulasi wawancara kerja profesional.","footerIcon":"award","footerTeks":"Target skor · Simulasi wawancara"},{"badge":"Jadwal","judul":"Waktu belajar fleksibel","deskripsi":"Tersedia sesi sore, malam, atau akhir pekan yang bisa diikuti secara online maupun tatap muka.","footerIcon":"calendar","footerTeks":"Online / tatap muka · Atur jadwal sendiri"}]}]}'),
('keunggulan', '{"judul":"Lengkap untuk","judulAksen":"Semua Kebutuhan","deskripsi":"Dari pendampingan PR hingga persiapan UTBK dan keterampilan kerja, semua jenjang tersedia dengan tutor yang tepat.","bento1":{"badge":"Kurikulum terpetakan","judul":"Satu sistem untuk enam jenjang","deskripsi":"Materi, target nilai, dan evaluasi setiap jenjang tersusun dalam satu peta belajar — dari Calistung sampai persiapan CPNS.","labelKiri":["SD","SMP","SMA"],"labelKanan":["UTBK","KULIAH","UMUM"],"labelTengah":"EduA","labelTengahSub":"SISTEM BELAJAR"},"bento2":{"badge":"Jadwal mingguan","judul":"Slot yang menyesuaikan","status":"Tersedia","hari":["Sen","Sel","Rab","Kam","Jum"],"jam":["15.00","16.30","18.00","19.30"],"chipLabels":["SD & MI","Kuliah","SMP","SMA","Online"],"footerKiri":"Senin–Sabtu · 08.00–20.00 WIB","footerKanan":"Privat · Grup · Online"},"bento3":{"badge":"Katalog program","judul":"Temukan kelas yang paling pas","filterItems":[{"label":"Semua","value":"semua"},{"label":"SD","value":"sd"},{"label":"SMP","value":"smp"},{"label":"SMA","value":"sma"},{"label":"Kuliah","value":"kuliah"},{"label":"Umum","value":"umum"}],"sortLabel":"Jenjang","countLabel":"program","kolom":["Program","Jenjang","Format"],"rows":[{"judul":"Bimbel SD & MI","deskripsi":"Pendampingan PR, Calistung, Matematika, IPA, dan Bahasa Inggris dengan metode bermain sambil belajar.","ikon":"bookOpen","warna":"#e31e24","jenjang":"SD","filter":"sd","format":"Privat · Grup"},{"judul":"Bimbel SMP & MTs","deskripsi":"Penguatan konsep mata pelajaran inti, persiapan ulangan harian, PTS/PAS, dan bimbingan masuk SMA favorit.","ikon":"graduationCap","warna":"#2f6bff","jenjang":"SMP","filter":"smp","format":"Privat · Grup"},{"judul":"Bimbel SMA, SMK & UTBK","deskripsi":"Pendalaman Matematika, Fisika, Kimia, Ekonomi, Bahasa Inggris, plus tryout dan strategi lolos PTN.","ikon":"award","warna":"#1d4ed8","jenjang":"SMA","filter":"sma","format":"Privat · Grup · Online"},{"judul":"Bimbingan Mahasiswa","deskripsi":"Pendampingan mata kuliah jurusan, statistik, kalkulus, persiapan TOEFL/IELTS, hingga konsultasi tugas akhir.","ikon":"sparkles","warna":"#059669","jenjang":"Kuliah","filter":"kuliah","format":"Privat · Online"},{"judul":"Kelas Umum & Pegawai","deskripsi":"Bahasa Inggris kerja, Excel & perkantoran, serta persiapan tes CPNS/BUMN untuk karyawan dan masyarakat umum.","ikon":"users","warna":"#142d88","jenjang":"Umum","filter":"umum","format":"Grup · Online"}],"catatanJudul":"Privat & online fleksibel.","catatanIsi":"Belajar 1-on-1 di rumah, kelompok kecil di cabang, atau kelas online interaktif sesuai jadwalmu.","tanyaJadwalTeks":"Tanya jadwal","tanyaJadwalWaMessage":"Halo EduA Indonesia, saya ingin menanyakan jadwal dan format kelas yang tersedia."}}'),
('tutor_ulasan', '{"tutorEyebrow":"Tim Pengajar","tutorJudul":"Tutor Berpengalaman &","tutorJudulAksen":"Tersertifikasi","tutorDeskripsi":"Daftar pengajar aktif EduA yang siap mendampingi proses belajarmu dengan sabar dan terstruktur.","tutorTombolTeks":"Portal & Jadwal Tutor","tutorTombolLink":"/login","tutorKosongTeks":"Daftar tutor akan tampil otomatis saat terhubung ke EduA Management.","sesiLabel":"sesi mengajar","ulasanEyebrow":"Ulasan Siswa","ulasanJudul":"Apa Kata","ulasanJudulAksen":"Siswa EduA","ulasanDeskripsi":"Penilaian dan pengalaman belajar langsung dari siswa aktif EduA Indonesia.","ulasanKosongTeks":"Belum ada ulasan siswa yang dipublikasikan. Siswa aktif dapat memberikan bintang & ulasan langsung dari Portal Siswa.","ratingSuffix":"/ 5.0 · {total} Ulasan","tutorLabelPrefix":"Tutor:"}'),
('galeri', '{"eyebrow":"Galeri · Suasana Belajar","judulBaris1":"Suasana belajar","judulBaris2":"di EduA.","deskripsi":"Momen nyata dari kelas privat, kelompok kecil, dan sesi online — tempat siswa berlatih tanpa takut salah.","infoLabel":"{count} foto · satu kelas","semuaLabel":"Semua","footerKiri":"Setiap sesi punya cerita.","footerKanan":"Tekan & geser foto untuk mengayun · Klik untuk memperbesar","kosongTeks":"Belum ada foto galeri yang ditampilkan."}'),
('cta', '{"judul":"Siap Mulai Belajar Bareng Tutor EduA?","subjudul":"Daftar kelas konsultasi & trial sekarang. Tersedia untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.","tombolTeks":"Daftar Sekarang","tombolLink":"/daftar","tombolBg":"#ffffff","tombolText":"#0f2167","waTeks":"Konsultasi gratis via WhatsApp →","waPesan":"Halo EduA Indonesia, saya ingin mendaftar kelas konsultasi & trial. Boleh dibantu informasi program, jadwal, dan biayanya?"}'),
('kontak', '{"eyebrow":"PENDAFTARAN & KONTAK","judul":"Konsultasi Program & Jadwal Belajar","subjudul":"Tanyakan biaya, pilihan tutor, atau jadwal kelas untuk jenjang SD, SMP, SMA, Mahasiswa, maupun Umum & Pegawai. Tim EduA siap membantu.","alamat":"Jl. Pendidikan Raya No. 88, Bandung, Jawa Barat","email":"owner@edua.id","telepon":"+62 812-3456-7890","whatsapp":"6281234567890","jamOperasional":"Senin - Sabtu, 08.00 - 20.00 WIB","instagram":"https://instagram.com","facebook":"https://facebook.com","youtube":"https://youtube.com","linkedin":"https://linkedin.com","langkahList":[{"judul":"Pilih jenjang","deskripsi":"Tentukan jenjang atau kebutuhan belajarmu, dari SD hingga umum & pegawai."},{"judul":"Daftar Online atau Chat WA","deskripsi":"Isi form pendaftaran online atau konsultasi dengan tim EduA untuk pilih tutor terbaik."},{"judul":"Atur jadwal & mulai belajar","deskripsi":"Pantau jadwal, tagihan, dan progres belajar langsung dari Portal Siswa."}],"labelAlamat":"Alamat","labelTelepon":"Telepon","labelEmail":"Email","labelJam":"Jam Operasional","formJudul":"Konsultasi Gratis via WhatsApp","formSubjudul":"Isi formulir ini untuk membuka WhatsApp dengan pesan konsultasi yang sudah terisi otomatis.","formNamaLabel":"Nama lengkap *","formNamaPlaceholder":"Nama lengkap","formEmailLabel":"Email *","formEmailPlaceholder":"email@contoh.com","formTeleponLabel":"No. WhatsApp","formTeleponPlaceholder":"0812-xxxx-xxxx","formSubjekLabel":"Jenjang / Topik","formSubjekOptions":["Konsultasi Program","SD & SMP","SMA & UTBK","Mahasiswa & Umum"],"formPesanLabel":"Pesan *","formPesanPlaceholder":"Tulis kebutuhan belajar atau jadwal yang diinginkan...","formTombolTeks":"Kirim via WhatsApp","formWaPrefix":"Halo EduA Indonesia, saya ingin berkonsultasi.","formFeedback":"Pesan sudah tersimpan dan disiapkan di WhatsApp. Silakan lanjutkan pengiriman di sana agar tim EduA segera merespons.","formError":"Gagal menyimpan pesan. Silakan coba lagi atau hubungi kami langsung via WhatsApp.","asideJudul":"Butuh respon lebih cepat?","asideSubjudul":"Chat langsung admin via WhatsApp","asideWaTeks":"Chat WhatsApp","asideWaPesan":"Halo EduA Indonesia, saya ingin berkonsultasi mengenai program belajar.","asideEmailTeks":"Email","asideEmailSubject":"Konsultasi Program EduA","asideEmailBody":"Halo EduA Indonesia, saya ingin bertanya tentang program belajar."}'),
('footer', '{"deskripsi":"Lembaga bimbingan belajar terpercaya untuk SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai. Belajar lebih nyaman, terarah, dan berprestasi.","copyright":"© 2026 EduA Indonesia","judulHalaman":"Halaman","halamanLinks":[{"label":"Program","href":"#program"},{"label":"Keunggulan","href":"#fitur"},{"label":"Tentang","href":"#tentang"},{"label":"Visi & Misi","href":"#visi-misi"},{"label":"Tutor","href":"#tutor"},{"label":"Galeri","href":"#galeri"},{"label":"Kontak","href":"#kontak"}],"judulPortal":"Portal & Program","portalLinks":[{"label":"Daftar Siswa Baru","href":"/daftar","highlight":true,"waMessage":""},{"label":"Portal Siswa & Tutor","href":"/login","highlight":false,"waMessage":""},{"label":"SD & SMP","href":"#program","highlight":false,"waMessage":""},{"label":"SMA & UTBK","href":"#program","highlight":false,"waMessage":""},{"label":"Mahasiswa & Umum","href":"#program","highlight":false,"waMessage":""},{"label":"Konsultasi Program","href":"whatsapp","highlight":false,"waMessage":"Halo EduA Indonesia, saya ingin mendaftar kelas di EduA. Boleh dibantu informasi program dan jadwalnya?"}],"judulKontak":"Kontak","kembaliKeAtas":"Kembali ke atas ↑"}'),
('kode_landing', '{"aktif":false,"html":"","css":"","js":""}');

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

-- ---------------------------------------------------------------------
-- 9. Tabel tutor_publik (Data Tutor Tampil di Landing Page)
--    Sumber utama: EduA Management; tabel ini menjadi data lokal/fallback.
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `tutor_publik`;
CREATE TABLE `tutor_publik` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nip` VARCHAR(30) NOT NULL,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `status_kepegawaian` ENUM('tetap', 'kontrak', 'tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
  `cabang_nama` VARCHAR(120) DEFAULT NULL,
  `total_mengajar` INT UNSIGNED NOT NULL DEFAULT 0,
  `foto_url` VARCHAR(500) DEFAULT NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tutor_publik_nip` (`nip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tutor_publik` (`nip`, `nama_lengkap`, `status_kepegawaian`, `cabang_nama`, `total_mengajar`, `foto_url`, `urutan`) VALUES
('TUT-BDG-001', 'Kak Raka Pratama', 'tetap', 'EduA Bandung Pusat', 124, '/images/hero-bimbel.jpg', 1),
('TUT-BDG-002', 'Kak Sinta Dewi', 'tetap', 'EduA Bandung Pusat', 98, '/images/program-sd-smp.jpg', 2),
('TUT-BDG-003', 'Kak Alya Rahmawati', 'tetap', 'EduA Bandung Pusat', 112, '/images/program-sma-utbk.jpg', 3),
('TUT-CMH-001', 'Kak Dimas Wijaya', 'kontrak', 'EduA Cabang Cimahi', 76, '/images/program-mahasiswa-umum.jpg', 4),
('TUT-CMH-002', 'Kak Tania Saputri', 'tetap', 'EduA Cabang Cimahi', 89, '/images/hero-bimbel.jpg', 5),
('TUT-DPK-001', 'Kak Fajar Nugroho', 'tidak_tetap', 'EduA Cabang Depok', 54, '/images/program-sd-smp.jpg', 6),
('TUT-BDG-004', 'Kak Nabila Putri', 'kontrak', 'EduA Bandung Pusat', 67, '/images/program-sma-utbk.jpg', 7),
('TUT-BKS-001', 'Kak Reza Mahendra', 'tidak_tetap', 'EduA Cabang Bekasi', 48, '/images/program-mahasiswa-umum.jpg', 8);

-- ---------------------------------------------------------------------
-- 9b. Tabel tutor_foto (Penyimpanan Foto Tutor di Database)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `tutor_foto`;
CREATE TABLE `tutor_foto` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nip` VARCHAR(30) NOT NULL,
  `foto_url` VARCHAR(500) NOT NULL,
  `nama_file` VARCHAR(255) DEFAULT NULL,
  `diperbarui_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tutor_foto_nip` (`nip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 10. Tabel ulasan_siswa (Ulasan Siswa Tampil di Landing Page)
--     Sumber utama: EduA Management; tabel ini menjadi data lokal/fallback.
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `ulasan_siswa`;
CREATE TABLE `ulasan_siswa` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `komentar` TEXT NOT NULL,
  `nama_siswa` VARCHAR(120) NOT NULL,
  `jenjang_siswa` VARCHAR(60) NOT NULL DEFAULT '',
  `nama_tutor` VARCHAR(120) NOT NULL DEFAULT '',
  `dibuat_pada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status_tampil` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_ulasan_siswa_tampil` (`status_tampil`, `dibuat_pada`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `ulasan_siswa` (`rating`, `komentar`, `nama_siswa`, `jenjang_siswa`, `nama_tutor`, `dibuat_pada`) VALUES
(5, 'Penjelasan Kak Raka tentang fungsi kuadrat akhirnya bikin aku paham, bukan cuma hafal rumus. Nilai ulangan Matematika ku naik dari 72 jadi 88.', 'Nadia Kusuma', 'SMA / SMK', 'Kak Raka Pratama', '2026-12-18 09:15:00'),
(5, 'Kelas Bahasa Inggris-nya seru dan nggak kaku. Aku jadi lebih berani ngomong dan sekarang lebih cepat paham soal reading.', 'Bima Santoso', 'SMA / SMK', 'Kak Sinta Dewi', '2026-12-17 16:40:00'),
(5, 'Aku dibantu banget buat ngerti statistik buat skripsi. Kak Dimas sabar ngulang materi dari dasar sampai aku benar-benar paham.', 'Alya Putri', 'Mahasiswa', 'Kak Dimas Wijaya', '2026-12-16 19:05:00'),
(5, 'Belajar sama Kak Alya rasanya kayak main sambil belajar. Sekarang Rafi udah lancar perkalian dan nggak takut lagi sama pelajaran Matematika.', 'Rafi Akbar', 'SD', 'Kak Alya Rahmawati', '2026-12-15 13:20:00'),
(5, 'Materi Excel kantor dijelasin pakai contoh nyata pekerjaan aku. Nggak lama setelah kelas, aku langsung bisa bikin laporan otomatis di kantor.', 'Kevin Wijaya', 'Umum & Pegawai', 'Kak Fajar Nugroho', '2026-12-14 10:30:00'),
(4, 'Penjelasan IPA-nya enak diikuti dan banyak contoh soal. Kadang sesi terasa kurang waktu buat latihan, tapi overall membantu banget buat ulangan.', 'Zahra Aulia', 'SMP', 'Kak Nabila Putri', '2026-12-13 15:10:00'),
(5, 'Persiapan TOEFL-nya terarah banget. Kak Tania kasih strategi per bagian dan aku jadi lebih siap waktu tes.', 'Siti Rahma', 'Mahasiswa', 'Kak Tania Saputri', '2026-12-12 18:45:00'),
(5, 'Fisikanya jadi masuk akal karena Kak Reza selalu mulai dari konsep dasar lalu latihan soal bertingkat. Sekarang aku malah suka Fisika.', 'Dimas Arya', 'SMA / SMK', 'Kak Reza Mahendra', '2026-12-11 14:00:00'),
(4, 'Kelas conversation-nya nyaman untuk pemula kayak aku. Tutor ramah, cuma jadwalnya perlu diatur lebih awal karena slotnya cepat penuh.', 'Farah Diba', 'Umum & Pegawai', 'Kak Sinta Dewi', '2026-12-10 20:15:00');

SET FOREIGN_KEY_CHECKS = 1;
