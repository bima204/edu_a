# Progres Update Sistem EduA (`edu-a`)

Dokumen ini merangkum pembaruan terbaru pada ekosistem **EduA Indonesia** (`edu a management` dan `commpany profile edu a`) sesuai kebutuhan operasional di [catatan request.md](file:///f:/semster%205/edu-a/catatan%20request.md).

---

## 1. Pembaruan Website & Company Profile (`commpany profile edu a`)

- **Redesign Landing Page Multi-Tema + GSAP ScrollTrigger**:
  - **Hero (`#beranda`)**: Tema *Antariksa / Astronot* dengan warna Navy & Merah khas logo EduA, animasi GSAP, form konsultasi WhatsApp, tombol daftar siswa baru (`/daftar`), dan slider 3D `CircularGallery`.
  - **Program (`#program`)**: Tema *Blueprint Teknik* dengan kartu `PixelCard` per jenjang (SD/SMP, SMA/UTBK, Mahasiswa/Umum).
  - **Keunggulan (`#fitur`)**: Tema *Lab Sirkuit Teknologi* dengan animasi jalur chip + daftar fitur dinamis dari CMS.
  - **Tentang (`#tentang`)**: Tema *Tata Surya Kosmik* dengan lintasan orbit, planet, matahari, statistik, dan keunggulan.
  - **Visi & Misi (`#visi-misi`)**: Tema *Kompas Navigasi* tersambung ke CMS `visi_misi`.
  - **Tim Pengajar (`#tutor`) & Ulasan (`#ulasan`)**: Tersinkron langsung dari `edu a management` (`/api/management/tutors` & `/api/management/reviews`).
  - **Galeri (`#galeri`)**: Tema *Jungle Polaroid* dengan tali gantung, filter kategori, dan modal lightbox.
  - **Navbar Scroll-Spy**: Penanda aktif otomatis mengikuti posisi scroll halaman.
- **Upgrade Halaman Auth (`/login` & `/daftar`)**:
  - Menyelaraskan tampilan [AuthLogin.tsx](file:///f:/semster%205/edu-a/commpany%20profile%20edu%20a/src/pages/auth/AuthLogin.tsx) dan [AuthRegister.tsx](file:///f:/semster%205/edu-a/commpany%20profile%20edu%20a/src/pages/auth/AuthRegister.tsx) dengan tema Cosmic EduA.
- **Kontak Langsung WhatsApp & Penyederhanaan CMS**:
  - Menghapus menu *Pesan Masuk* dari Admin CMS; form kontak di landing page langsung membuka WhatsApp dengan isi pesan terisi otomatis.
- **Portal Siswa / Ortu (`/siswa`)**:
  - Menampilkan badge preferensi laporan orang tua (**Mingguan** / **Per Semester**) dan pengingat tagihan (**Awal Bulan** / **Akhir Bulan** / **Manual**) di [StudentPortal.tsx](file:///f:/semster%205/edu-a/commpany%20profile%20edu%20a/src/pages/student/StudentPortal.tsx).

---

## 2. Pembaruan Operasional Inti (`edu a management`)

### A. Migrasi Database (`09_cohort_tarif_jadwal_payroll.sql`)
- Menjalankan migrasi [09_cohort_tarif_jadwal_payroll.sql](file:///f:/semster%205/edu-a/edu%20a%20management/api/migrations/09_cohort_tarif_jadwal_payroll.sql) (`npm run migrate` → sukses):
  - Penanda `cohort_type` (`LEGACY` / `NEW`) & `is_legacy` pada `siswa` dan `tutor`.
  - Preferensi orang tua pada `siswa`: `billing_reminder_type` (`AWAL_BULAN` | `AKHIR_BULAN` | `MANUAL`), `report_frequency` (`MINGGUAN` | `PER_SEMESTER`), `tipe_kelas_utama` (`REGULER` | `PRIVATE`), dan `kuota_sesi_bulanan`.
  - Tabel baru: `master_tarif_siswa`, `master_rate_payroll`, `rombel_kelas`, `rombel_anggota`, `jadwal_rutin`, `sesi_kehadiran`, `wa_templates`, dan `wa_blast_logs`.
  - Kolom tambahan pada `sesi_kelas` (`tipe_kelas`, `rombel_id`, `jadwal_rutin_id`, `lokasi`, `transport_fee`, `is_rescheduled`, `catatan_reschedule`) dan `tagihan` (`periode_bulan`, `jumlah_hadir`, `kuota_paket`, `extra_session`, `extra_charge`).

### B. Import & Export Excel + Cohort Lama vs Baru
- **Direktori Siswa** ([StudentsPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/people/StudentsPage.tsx)) & **Direktori Tutor** ([TutorsPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/people/TutorsPage.tsx)):
  - Tombol **Download Template Excel**, **Import Excel** (dengan modal preview validasi **duplikasi nama + no. HP** dan **kolom kosong** sebelum disimpan ke DB), dan **Export Excel**.
  - Filter tab dan badge **`LAMA` (Legacy)** vs **`BARU` (New)**, serta pengaturan langsung preferensi tagihan & laporan ortu.

### C. Master Tarif Dinamis & Tagihan Kelebihan Sesi (Over-Session Charge)
- **Master Tarif Siswa** ([PackagesPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/finance/PackagesPage.tsx)):
  - Matriks tarif dinamis (`LAMA`/`BARU` × `REGULER`/`PRIVATE` × `SD`/`SMP`/`SMA`/`UMUM`) yang nominal paket & tarif extra per sesinya bisa diisi/ubah kapan saja.
- **Generator Tagihan Bulanan** ([BillingPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/finance/BillingPage.tsx)):
  - Menghitung otomatis `total_hadir` bulan berjalan; jika `total_hadir > kuota_paket` (misal hadir 9x dari paket 8x), selisihnya (`extra_session`) otomatis dikalikan `tarif_extra_sesi` ke draf tagihan bulan berjalan atau bulan berikutnya.

### D. Penjadwalan Rombel (Reguler) vs Private & Reschedule Fleksibel
- **Schedule Board** ([ScheduleBoardPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/schedule/ScheduleBoardPage.tsx)):
  - **Rombel / Class Group**: 1 sesi untuk banyak siswa pada kelas Reguler.
  - **Jadwal Rutin Mingguan**: Template rutin yang dapat di-generate otomatis menjadi daftar sesi 4 minggu ke depan.
  - **Reschedule per Tanggal & Absensi Lokasi**: Ubah jam/tanggal/lokasi 1 pertemuan tertentu tanpa merusak jadwal rutin, serta catat kehadiran (`HADIR` / `ALPA` / `IZIN` / `SAKIT`) dan lokasi (`DI_TEMPAT` / `DI_RUMAH_SISWA` / `ONLINE`).

### E. Otomasi Payroll Hulu ke Hilir
- **Payroll & Slip Gaji** ([PayrollPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/finance/PayrollPage.tsx)):
  - **Rekap Otomatis**: Menghitung gaji **Reguler berbasis kuota siswa (SD/SMP/SMA + sesi/minggu)**, **Private (Lama/Baru)**, **Transport Fee (kunjungan ke rumah)**, dan **Penyesuaian Substitute** → **Take Home Pay**.
  - **Master Rate Payroll**: Matriks rate yang dapat disesuaikan untuk Tutor Lama vs Tutor Baru, ditambah tombol **Export Excel** dan **Cetak Slip**.

### F. Pusat Komunikasi Orang Tua (Communication Center / Blast WA)
- **Halaman Baru** ([CommunicationCenterPage.tsx](file:///f:/semster%205/edu-a/edu%20a%20management/src/Page/crm/CommunicationCenterPage.tsx)):
  - Antrean terfilter (*Tagihan Awal Bulan*, *Tagihan Akhir Bulan*, *Kelebihan Sesi*, *Alpa / Belum Berangkat*, *Pengingat Jadwal*).
  - Editor template dinamis dengan placeholder (`{{nama_ortu}}`, `{{nama_siswa}}`, `{{jenjang}}`, `{{jadwal_berikutnya}}`, `{{total_sesi}}`, `{{extra_sesi}}`, `{{nominal_tagihan}}`, `{{status_absen}}`) + tombol **Preview & Edit** sebelum kirim ke WhatsApp.

---

## 3. Status Verifikasi

- Migrasi database `09_cohort_tarif_jadwal_payroll.sql`: **Sukses** (`exit code 0`).
- Build `edu a management` (`tsc --noEmit && vite build`): **Sukses** (`exit code 0`).
- Build `commpany profile edu a` (`tsc && vite build`): **Sukses** (`exit code 0`).
