# Task List — Integrasi Ekosistem EduA (Single Source of Truth)

Arsitektur target:
- **`edu a management`** (`localhost:5001`) = **Single Source of Truth** (CRM/prospek, siswa, paket, tagihan, akuntansi, laporan belajar, skor ujian, konfigurasi form).
- **`commpany profile edu a`** (`localhost:5005`) = **Etalase Publik & Frontend Portal** (Landing Page, Form Daftar dinamis, Portal Siswa/Ortu yang membaca data dari Management).
- **`edu a exam`** (`localhost:5002`) = **Platform Ujian CBT** (menerima peserta dari Management, mengirim hasil skor kembali ke Management).

---

## Fase 1: Penyelarasan Konfigurasi & Pondasi Ekosistem
- [x] **1.1** Audit dan samakan `.env`, `.env.example`, serta `X-API-Key` antar ketiga sistem:
  - Perbarui `LANDING_API_BASE_URL` di `edu a management/.env` & `.env.example` ke `http://localhost:5005`.
  - Perbaiki `edu a exam/.env.example` (`PORT=5002`, `DB_NAME=eduaexam`) agar tidak bentrok dengan Management (`5001`).
  - Tambahkan `MANAGEMENT_API_BASE_URL=http://localhost:5001` dan `LANDING_INTEGRATION_API_KEY` di `commpany profile edu a/.env` & `.env.example`.
- [x] **1.2** Perbaiki portabilitas lintas PC (`tsconfig.json`, `api/database.js`, dan `setup.ps1`):
  - Hapus `"baseUrl": "."` yang rawan error lintas versi TS dan ganti `paths` ke `"./src/*"` di ketiga `tsconfig.json`.
  - Samakan pembacaan `.env` berbasis `__dirname` di `edu a exam/api/database.js` dan tambahkan auto-create database (`CREATE DATABASE IF NOT EXISTS`) di ketiga `api/database.js`.
  - Buat `setup.ps1` di root `edu-a` untuk otomatis setup `.env`, `npm install` (root + `api`), dan opsional `-Migrate`.
- [x] **1.3** Verifikasi build TypeScript & koneksi MySQL di ketiga sistem.

## Fase 2: Form Daftar & Konten Dinamis (Management → Company Profile)
- [x] **2.1** Perluas konfigurasi landing page di `edu a management`:
  - Tambahkan schema konfigurasi form pendaftaran (`landing_form_config` di `pengaturan_aplikasi`) dan expose lewat `GET /api/public/landing-config`.
  - Tambahkan endpoint `GET/POST /api/admin/landing-form-config` dan panel **"Atur Form Daftar"** di `edu a management/src/Page/settings/EcosystemPage.tsx`.
  - Perluas `POST /api/public/intake` (`crmController.js`) untuk menerima `cabang_id`, `program_nama`, `paket_nama`, `jenjang`, `nama_ortu`, dan `catatan`.
- [x] **2.2** Hubungkan halaman pendaftaran di `commpany profile edu a`:
  - Tambahkan bridge `GET /api/management/landing-config` dan `POST /api/management/intake` di `commpany profile edu a/api/index.js`.
  - Update `/daftar` (`AuthRegister.tsx`) agar render form secara dinamis dari `edu a management` dan mengirim pendaftaran langsung ke tabel `prospek` Management.

## Fase 3: Integrasi Payment Gateway (Company Profile / Gateway → Management)
- [x] **3.1** Siapkan alur checkout/payment gateway sandbox pada `commpany profile edu a`:
  - Buat [paymentGatewayController.js](file:///f:/semster%205/edu-a/commpany%20profile%20edu%20a/api/controllers/paymentGatewayController.js) (`POST /api/payments/sandbox/checkout`) yang menyimpan transaksi sandbox dan langsung mendorong webhook ke `edu a management`.
  - Tambahkan opsi **Bayar Instan (Sandbox Gateway)** di modal pembayaran `StudentPortal.tsx` dan di layar sukses pendaftaran `AuthRegister.tsx`.
- [x] **3.2** Lengkapi handler di `edu a management` (`POST /api/integration/landing-payments` & `syncAdminLandingPayments`):
  - Catat transaksi ke `pembayaran_online`.
  - Otomatis konversi `prospek` menjadi `siswa` aktif (jika cocok via email/telepon dan belum dikonversi).
  - Otomatis update status `tagihan` & buat record `pembayaran` jika ada tagihan terbuka.
  - Otomatis posting jurnal akuntansi double-entry (`jurnal_umum` & `detail_jurnal`) secara idempoten.
- [x] **3.3** Sediakan endpoint `GET /api/integration/payments` (protected `X-API-Key`) di `commpany profile edu a` untuk mendukung pull sync dari `edu a management`.

## Fase 4: Portal Siswa & Orang Tua Terpusat (Tanpa Double Entry)
- [x] **4.1** Buat endpoint autentikasi & data Portal Siswa/Ortu di `edu a management`:
  - Tambahkan `POST /api/public/portal-login` (login via Email/NIS + Kode Akses Wali 6 digit atau kata sandi, mengembalikan JWT `role: 'siswa'`).
  - Tambahkan `GET /api/portal/student` (dan perluas `POST /api/public/portal`) yang menggabungkan profil siswa, sesi/laporan belajar, `tagihan`, dan skor TOEFL (`exam_results`).
- [x] **4.2** Update `commpany profile edu a` (`/login` dan `/siswa` / `StudentPortal.tsx`):
  - Tambahkan bridge `POST /api/management/portal-login` & `GET /api/management/portal/student` di `commpany profile edu a/api/index.js`.
  - Update `AuthLogin.tsx` (mode *Siswa / Orang Tua* vs *Admin CMS*) untuk login ke API `edu a management` (dengan fallback akun lokal lama).
  - Update `StudentPortal.tsx` agar menampilkan sesi/laporan belajar, tab **Skor TOEFL**, dan tagihan langsung dari `edu a management`.
- [x] **4.3** Tandai *deprecated* menu duplikat `/admin/siswa` (`Siswa Lokal (Legacy)`) di `AdminLayout.tsx` & `AdminStudents.tsx`.

## Fase 5: Sinkronisasi Peserta (Management → EduA Exam)
- [x] **5.1** Buat endpoint inbound di `edu a exam` (`GET /api/integration/sessions` & `POST /api/integration/participants`, dilindungi `X-API-Key`) untuk menerima/upsert peserta ujian (`pengguna`) dan mengaitkannya ke `sesi_ujian`.
- [x] **5.2** Tambahkan fitur di `edu a management` (`GET /api/admin/exam-sessions`, `POST /api/admin/exam-participants/sync`, dan tombol **Kirim Siswa Aktif ke Exam** di `EcosystemPage.tsx`) untuk mengirim peserta langsung tanpa import Excel manual.

## Fase 6: Pengujian End-to-End & Cleanup
- [ ] **6.1** Uji alur penuh end-to-end (saat MySQL & ketiga server `npm run dev` dinyalakan):
  - Daftar di Landing Page → masuk `prospek` Management → bayar via Payment Gateway → `tagihan` lunas & masuk Akuntansi → siswa aktif → sync peserta ke `edu a exam` → submit ujian → skor masuk ke Management → skor & laporan belajar tampil di Portal Ortu.
- [x] **6.2** Perbarui `.env.example` di ketiga project, hapus file legacy `commpany profile edu a/tech.md`, buat [README.md](file:///f:/semster%205/edu-a/README.md), dan verifikasi `npm run build` di ketiga project (ExitCode 0).
