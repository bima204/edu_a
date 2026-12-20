# Ekosistem EduA (`edu-a`)

Tiga sistem terintegrasi dengan **`edu a management`** sebagai **Single Source of Truth**:

| Sistem | Frontend | Backend | Database | Peran |
| :--- | :--- | :--- | :--- | :--- |
| **edu a management** | `:5173` | `:5001` | `edua_management` | Pusat operasional, CRM/prospek, siswa, tagihan, akuntansi, laporan belajar, skor ujian, & konfigurasi form |
| **edu a exam** | `:5174` | `:5002` | `eduaexam` | Platform ujian CBT TOEFL ITP (SEB protected, offline sync, ETS scoring) |
| **commpany profile edu a** | `:5175` | `:5005` | `landingpageedua` | Website publik, form `/daftar` dinamis, Sandbox Payment Gateway, & Portal Siswa/Ortu |

## Setup di PC Baru (Setelah Clone dari GitHub)

1. Pastikan **MySQL** (XAMPP/Laragon/MariaDB) sudah menyala di port `3306` (atau sesuaikan di `.env` masing-masing setelah setup).
2. Jalankan dari root folder `edu-a`:
   ```powershell
   .\setup.ps1 -Migrate
   ```
   Script ini otomatis menyalin `.env.example` → `.env`, menjalankan `npm install` di frontend & `api/` untuk ketiga project, dan menjalankan migrasi database.

## Menjalankan Ketiga Sistem

Buka 3 terminal (atau jalankan masing-masing dari foldernya):
```powershell
cd "edu a management"; npm run dev
cd "edu a exam"; npm run dev
cd "commpany profile edu a"; npm run dev
```

## Alur Integrasi Utama (Tanpa Double Entry)
1. **Form Daftar Dinamis:** Diatur dari `edu a management` (tab *Ecosystem → Company Profile & Pembayaran → Atur Form Daftar*), di-render di `/daftar` (`commpany profile edu a`), dan submit langsung ke tabel `prospek` Management.
2. **Sandbox Payment Gateway:** Pembayaran di `/daftar` atau `/siswa` (`commpany profile edu a`) otomatis mengirim webhook ke `edu a management` → konversi `prospek` jadi `siswa` aktif (jika cocok), melunasi `tagihan`, dan memposting jurnal double-entry ke `jurnal_umum`.
3. **Portal Siswa & Ortu (`/siswa`):** Login dengan Email/NIS + Kode Akses Wali (6 digit) dari `edu a management` untuk melihat sesi belajar, tagihan, dan skor TOEFL (`exam_results`).
4. **Sync Peserta & Skor Ujian:** Dari `edu a management` (*Ecosystem → EduA Exam*), kirim siswa aktif ke sesi ujian di `edu a exam`; setelah peserta submit ujian, skor TOEFL otomatis masuk kembali ke Management.
