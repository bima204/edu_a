# Skema Pengujian End-to-End — EduA Management & Landing Page

Dokumen ini berisi urutan pengujian lengkap dari awal sampai akhir untuk memastikan seluruh fitur di **`edu a management`** dan **`commpany profile edu a`** (plus koneksi ke **`edu a exam`**) berjalan sinkron tanpa *double entry*.

---

## Persiapan Awal

1. Pastikan **MySQL** menyala di port `3306`.
2. Jalankan server di masing-masing folder (restart jika baru selesai update kode):
   - **EduA Management:** `cd "edu a management"; npm run dev` → Frontend `http://localhost:5173` | Backend `http://localhost:5001`
   - **Company Profile / Landing Page:** `cd "commpany profile edu a"; npm run dev` → Frontend `http://localhost:5175` | Backend `http://localhost:5005`
   - *(Opsional untuk tes ujian)* **EduA Exam:** `cd "edu a exam"; npm run dev` → Frontend `http://localhost:5174` | Backend `http://localhost:5002`

### Akun Uji Siap Pakai
- **Owner / Admin Management:** `http://localhost:5173/login` → `owner@edua.id` / `owner123`
- **Tutor (Portal `/tutor`):** `http://localhost:5175/login` → `jonathan@edua.id` (atau `reza@edua.id`, `clara@edua.id`, `tania@edua.id`, `dinda@edua.id`, `fajar@edua.id`) / `tutor123`

---

## Skenario 1: Onboarding & Panduan Sistem (Management)
1. [ ] Buka `http://localhost:5173` dan login sebagai `owner@edua.id`.
2. [ ] **Popup Pertama Kali Buka:** Saat pertama kali masuk, popup **Panduan Mudah EduA Management** muncul otomatis.
3. [ ] Uji tombol panah kiri/kanan (`<` / `>`) dan titik indikator untuk berganti halaman, lalu periksa panah penunjuk tombol di tiap preview.
4. [ ] Centang **"Jangan tampilkan otomatis lagi saat login"** → klik **Mengerti & Tutup**. Refresh halaman (`F5`) dan pastikan popup tidak muncul otomatis lagi.
5. [ ] Buka menu **Panduan Sistem** (`/panduan`) di sidebar kiri (atau klik ikon `?` di kanan atas) untuk memastikan panduan tetap bisa dibuka kapan saja.

---

## Skenario 2: Pengaturan Form Daftar Dinamis (Management → Landing Page)
1. [ ] Di `edu a management`, buka **CRM & Pemasaran → Intake Form Publik** (`/intake-form`).
2. [ ] Ubah **Judul Formulir** / **Teks Tombol Kirim** dan coba centang/hapus centang salah satu field (misal: **Minat Mata Pelajaran** atau **Wajibkan Email**).
3. [ ] Periksa **Preview Tampilan Ponsel** di sebelah kanan ikut berubah secara langsung.
4. [ ] Klik **Simpan Template** (di atas atau bawah kartu konfigurasi).
5. [ ] Buka tab baru ke `http://localhost:5175/daftar` → pastikan judul, tombol, serta field yang tampil/wajib **100% sesuai** dengan pengaturan di Management.

---

## Skenario 3: Pendaftaran Siswa Baru + Payment Gateway + Auto-Masuk Portal Siswa
1. [ ] Di `http://localhost:5175/daftar`, isi data calon siswa baru (contoh: Nama `Andi Pratama`, No. WA `081299988877`, Email `andi@test.com`), pilih **Cabang**, **Program Belajar**, dan **Paket Belajar** yang memiliki harga.
2. [ ] Klik **Kirim Pendaftaran**.
3. [ ] **Cek di Management:** Buka **CRM & Pemasaran → Leads Pipeline** (`/leads`) → pastikan `Andi Pratama` otomatis masuk dengan status **Baru** (tanpa input ulang).
4. [ ] Kembali ke layar sukses di `http://localhost:5175/daftar`, klik **Bayar Sekarang (Sandbox Gateway)**.
5. [ ] Pastikan browser **otomatis login dan langsung masuk ke `/siswa`** (`StudentPortal`).
6. [ ] **Cek di Management:**
   - Di **Leads Pipeline**, status `Andi Pratama` otomatis berubah menjadi **Konversi**.
   - Di **Direktori Siswa** (`/students`), `Andi Pratama` sudah terdaftar sebagai **Siswa Aktif** lengkap dengan **NIS** dan **Kode Akses Wali (6 digit)**.
   - Di **Integrasi & Cabang → Company Profile & Pembayaran** (`/ecosystem`), transaksi `EDUA-SBX-...` muncul berstatus **Lunas**.
   - Di **Keuangan & Akuntansi → Jurnal & Buku Besar** (`/accounting/journal`), jurnal pemasukan otomatis tercatat.

---

## Skenario 4: Portal Siswa & Ganti Password (`/siswa`)
1. [ ] Di halaman `/siswa` milik `Andi Pratama`, buka tab **Profil Saya**.
2. [ ] Di kartu **Keamanan & Kata Sandi**, catat **NIS** dan **Kode Akses Wali**, lalu isi **Kata Sandi Baru** (min. 6 karakter) dan klik **Simpan Kata Sandi**.
3. [ ] Klik **Keluar** di kanan atas.
4. [ ] Buka `http://localhost:5175/login` (form login general tanpa pilih kategori) → coba login ulang memakai **Email (`andi@test.com`) atau NIS** + **Kata Sandi Baru** → pastikan berhasil masuk kembali ke `/siswa`.
5. [ ] Uji tab **Perkembangan & Report**, tab **Skor TOEFL**, dan tab **Tagihan & Pembayaran** (jika ada tagihan terbuka, coba **Bayar Instan (Sandbox Gateway)**).

---

## Skenario 5: Direktori Tutor, Ubah Gaji & Jadwal Kelas (Management)
1. [ ] Di `edu a management`, buka **Siswa & Guru → Direktori Tutor** (`/tutors`).
2. [ ] Klik **Ubah Gaji** pada salah satu tutor (misal `Mr. Jonathan Lee`), ubah **Tarif Baru per Sesi** (misal dari `175000` menjadi `185000`), centang *"Terapkan juga ke jadwal kelas mendatang"*, lalu klik **Simpan Besaran Gaji**.
3. [ ] Coba tambah 1 tutor baru dengan mengisi **Kata Sandi Portal Tutor** (min. 6 karakter), lalu pastikan muncul tombol **Reset PW** pada baris tutor tersebut.
4. [ ] Buka **Akademik & Jadwal → Schedule Board** (`/schedule-board`), buat jadwal les baru untuk `Andi Pratama` dengan tutor `Mr. Jonathan Lee` (`jonathan@edua.id`).

---

## Skenario 6: Portal Tutor, Jurnal Mengajar & Sakit/Izin (`/tutor`)
1. [ ] Buka `http://localhost:5175/login` → login dengan `jonathan@edua.id` / `tutor123` (form general otomatis mendeteksi role Tutor dan mengarahkan ke `/tutor`).
2. [ ] **Sinkron Jadwal:** Pastikan jadwal `Andi Pratama` yang baru dibuat Admin di Management muncul di tab **Jadwal Mengajar**.
3. [ ] **Isi Jurnal:** Klik **Isi Jurnal** pada salah satu sesi, pilih status `Selesai (Hadir)`, isi catatan perkembangan belajar, lalu klik **Simpan Jurnal**.
   - **Cek Sinkronisasi:** Login sebagai `Andi Pratama` di `/siswa` → pastikan catatan dari tutor tampil di **Perkembangan & Report**!
4. [ ] **Ajukan Sakit / Izin:** Di `/tutor`, klik tab **Izin & Sakit** → klik **+ Ajukan Sakit / Izin** (atau tombol **Izin / Sakit** di kartu jadwal), pilih **Tanggal Izin**, pilih **Sakit**, isi alasan, lalu klik **Kirim Izin ke Admin Management**.

---

## Skenario 7: Notifikasi Admin, Persetujuan Izin & Substitusi Manual
1. [ ] Di `edu a management`, tunggu maksimal ~20 detik (atau pindah halaman) → pastikan **angka merah di lonceng notifikasi** kanan atas bertambah.
2. [ ] Klik ikon lonceng → uji klik salah satu item atau klik **Baca semua** → pastikan **angka merah di lonceng hilang**.
3. [ ] Buka **Akademik & Jadwal → Substitute Tutor** (`/substitutes`):
   - Pada blok **Pengajuan Sakit / Izin dari Portal Tutor**, pilih tutor pengganti (opsional) dan klik **Setujui Izin**.
   - **Cek di `/tutor`:** Refresh halaman `/tutor` milik `jonathan@edua.id` → pastikan banner hijau **Pemberitahuan: Pengajuan Sakit telah DISETUJUI Admin!** muncul di bagian atas dan status di tab *Izin & Sakit* berubah jadi **Disetujui Admin**.
4. [ ] **Uji Form Substitusi Manual:** Di kartu kiri **Ajukan Tutor Pengganti (Manual)** pada `/substitutes`, pilih sesi, lihat ringkasan info sesi muncul, pilih Tutor Pengganti, pilih **Bagi Persentase (Kustom)** (misal `70%`) dan cek hitungan otomatis honornya, lalu klik **Buat Pengajuan** → klik **Setujui & Alihkan**.

---

## Skenario 8: Payroll & Export Excel (`edu a management`)
1. [ ] Buka **Keuangan & Akuntansi → Payroll & Slip Gaji** (`/payroll`).
2. [ ] Pastikan kolom **Total Honor** tampil read-only berformat `Rp ...` dan tombol **Cetak Rekap** sudah tidak ada (hanya **Export Excel**).
3. [ ] Klik **Export Excel** → pastikan file `Payroll_EduA_YYYY-MM.xlsx` terunduh rapi.
4. [ ] Klik **Bayar & Auto-Jurnal** pada tutor yang belum lunas → pastikan tombol langsung berubah menjadi badge **Lunas** + nomor referensi `PAY-...` (dan tetap **Lunas** setelah halaman di-refresh).

---

## Skenario 9: Backup Database `.sql` & Integrasi EduA Exam
1. [ ] Di `edu a management`, buka **Pengaturan → Integrasi & Cabang** (`/ecosystem`).
2. [ ] Klik tombol **Download Backup SQL** di pojok kanan atas → pastikan file `edua_management_YYYY-MM-DD.sql` terunduh.
3. [ ] *(Jika `edu a exam` aktif)* Di tab **Hasil EduA Exam**, pilih sesi tujuan → klik **Kirim Siswa Aktif ke Exam** → cek di portal pengawas `edu a exam` (`http://localhost:5174/proctor/peserta`) bahwa siswa dari Management sudah masuk.
4. [ ] *(Jika `edu a exam` aktif)* Setelah peserta submit ujian di `edu a exam`, pastikan skor TOEFL otomatis masuk ke Management (`/ecosystem`) dan muncul di tab **Skor TOEFL** pada Portal Siswa (`/siswa`).
