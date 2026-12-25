# Ekosistem EduA (`edu-a`)

Tiga sistem terintegrasi dengan **`edu a management`** sebagai **Single Source of Truth**:

| Sistem | Frontend | Backend | Database | Peran |
| :--- | :--- | :--- | :--- | :--- |
| **edu a management** | `:5173` | `:5001` | `edua_management` | Pusat operasional, CRM/prospek, siswa, tutor, jadwal, tagihan, akuntansi, laporan belajar, skor ujian, & konfigurasi form |
| **edu a exam** | `:5174` | `:5002` | `eduaexam` | Platform ujian online CBT via HP/Laptop (Token unik per peserta, WA Blast, Room Scan Panorama AI, & snapshot berkala retensi 3 hari) |
| **edua_landing-page** | `:5175` | `:5005` | `landingpageedua` | Website publik multi-tema (GSAP + 3D Gallery), form `/daftar` dinamis, CMS `/admin`, Sandbox Payment Gateway, Portal Siswa/Ortu (`/siswa`), & Portal Tutor (`/tutor`) |

---

## 1. Tutorial Setup Lengkap di PC Baru

### Prasyarat
- **Node.js** (v20+ / LTS)
- **MySQL / MariaDB** (misal XAMPP atau Laragon) berjalan di port `3306`
- **Git** (dan **ngrok** jika ingin tes online dari HP/luar jaringan)

### Langkah Instalasi
1. Clone repositori dari GitHub dan masuk ke folder proyek:
   ```powershell
   git clone https://github.com/bima204/edu_a.git
   cd edu_a
   ```
2. Pastikan **MySQL sudah menyala** di XAMPP/Laragon.
3. *(Jika PowerShell menolak menjalankan script `.ps1`)*, izinkan sekali saja:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```
4. Jalankan script setup otomatis + migrasi database dari root folder:
   ```powershell
   .\setup.ps1 -Migrate
   ```
   Script ini otomatis:
   - Menyalin `.env.example` → `.env` di ketiga folder project.
   - Menjalankan `npm install` di frontend dan folder `api/` untuk ketiga sistem.
   - Menjalankan migrasi database (`npm run migrate`) di ketiga sistem.
5. *(Opsional)* Jika username/password/port MySQL di PC baru berbeda (bukan `root` tanpa password di port `3306`), edit file `.env` di masing-masing folder (`edu a management/.env`, `edu a exam/.env`, `edua_landing-page/.env`) lalu jalankan ulang `npm run migrate` di folder terkait.

### Menjalankan Ketiga Sistem Sekaligus (1 Perintah dari Folder Induk)
Cukup jalankan dari root folder `edu_a`:
```powershell
npm run dev
```
*(Atau `.\setup.ps1 -Migrate -Dev` pada PC baru untuk langsung install, migrasi DB, dan menyalakan semua server serentak).*

Jika ingin menjalankan terpisah di **3 terminal**:
```powershell
# Terminal 1 — EduA Management
cd "edu a management"; npm run dev

# Terminal 2 — EduA Exam
cd "edu a exam"; npm run dev

# Terminal 3 — Company Profile & Portal Siswa/Tutor
cd "edua_landing-page"; npm run dev
```

---

## 2. Daftar Akun & Password Default

> **Penting:** Ganti seluruh password default dan `JWT_SECRET` di file `.env` sebelum dipakai di server hosting/produksi.

| Sistem & Laman | URL Lokal | Username / Email / Login | Password Default |
| :--- | :--- | :--- | :--- |
| **EduA Management** (Owner/Admin) | `http://localhost:5173/login` | `owner@edua.id` | `owner123` |
| **EduA Exam — Pengawas / Proctor** | `http://localhost:5174/proctor/login` | `admin` *(jika belum ada pengawas di DB)* | `admin123` |
| **EduA Exam — Peserta Ujian** | `http://localhost:5174/student/login` | Nama Lengkap + No. Telepon / Email | **Token Unik Pribadi** (6 karakter dari tabel Data Peserta / WA Blast) |
| **Website & Portal Siswa/Wali** | `http://localhost:5175/login` | Email saat daftar *(atau NIS)* | `12345` *(atau Kode Akses Wali 6 digit)* |
| **Website & Portal Tutor** | `http://localhost:5175/login` | Email / NIP Tutor | Password yang diset admin di menu **Direktori Tutor** (mis. `tutor123`) |

---

## 3. Tutorial Menggunakan Ngrok (Akses Online dari HP / Luar WiFi)

Konfigurasi Vite di ketiga sistem (`vite.config.ts`) sudah mengaktifkan `allowedHosts: true` dan mem-proxy `/api` serta `/static`, sehingga 1 tunnel ngrok per aplikasi sudah cukup untuk frontend maupun backend.

### Setup Ngrok Sekali di PC Baru
1. Install `ngrok` (via Microsoft Store / `winget install ngrok.ngrok` / website `ngrok.com`).
2. Hubungkan akun ngrok Anda (ambil authtoken dari dashboard `ngrok.com`):
   ```powershell
   ngrok config add-authtoken TOKEN_NGROK_ANDA
   ```

### Menyalakan Ngrok
Pastikan aplikasi target sudah berjalan (`npm run dev`), lalu di folder root `edu_a` jalankan salah satu perintah berikut:

- **Untuk EduA Exam (Port `5174`):**
  ```powershell
  .\start-ngrok.ps1 exam
  ```
- **Untuk EduA Management (Port `5173`):**
  ```powershell
  .\start-ngrok.ps1 management
  ```
- **Untuk Website / Portal Siswa & Tutor (Port `5175`):**
  ```powershell
  .\start-ngrok.ps1 landing
  ```

> **Catatan Akun Ngrok Free:**
> - Akun free hanya memiliki **1 domain publik aktif** dalam satu waktu, jadi nyalakan **1 sistem** yang sedang ingin diuji/didemokan saja (tekan `Ctrl+C` sebelum pindah ke sistem lain).
> - URL `https://....ngrok-free.dev` otomatis memakai **HTTPS**, sehingga fitur kamera **Room Scan** & **Audio** di HP Android/iOS langsung berjalan normal.

---

## 4. Alur Integrasi Utama (Tanpa Double Entry)
1. **Website & CMS (`edua_landing-page`):** Landing page menggunakan desain multi-tema (Astronot, Blueprint, Lab Sirkuit, Tata Surya, Kompas, & Jungle) dengan scroll-spy navbar, daftar tutor & ulasan live dari `edu a management`, serta form kontak yang langsung diarahkan ke WhatsApp (tanpa kotak pesan masuk terpisah di CMS).
2. **Form Daftar Dinamis:** Diatur dari `edu a management` (*Ecosystem → Company Profile & Pembayaran → Atur Form Daftar*), di-render di `/daftar` (`edua_landing-page`), dan submit langsung ke tabel `prospek` & akun `siswa` (status awal *Pendaftar*).
3. **Pembayaran & Aktivasi Siswa:** Pembayaran di `/siswa` (Transfer Manual / QRIS / VA / Sandbox) otomatis mengirim webhook ke `edu a management` → mengaktifkan status **Siswa Aktif**, melunasi `tagihan`, dan memposting jurnal ke `jurnal_umum`.
4. **Portal Siswa & Ortu (`/siswa`):** Menampilkan tagihan, jadwal belajar, catatan tutor, event spesial liburan, skor TOEFL (`exam_results`), serta fitur ulasan bintang yang tampil di Landing Page.
5. **Sync Peserta, WA Blast & Skor Ujian:** Dari `edu a management` (*Ecosystem → EduA Exam*), kirim siswa ke sesi ujian; di `edu a exam`, peserta mendapat token unik pribadi (bisa dikirim otomatis via **WA Blast**), melakukan **Room Scan Panorama AI**, dan setelah submit ujian, skor TOEFL otomatis masuk kembali ke Management.
