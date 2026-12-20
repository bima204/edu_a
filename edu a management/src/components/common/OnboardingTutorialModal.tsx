import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  BookOpenCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export const ONBOARDING_STORAGE_KEY = 'edua_onboarding_seen_v1';
const TUTORIAL_PROGRESS_KEY = 'edua_tutorial_checked_steps_v1';

export interface TutorialTab {
  id: string;
  tabLabel: string;
  heading: string;
  summary: string;
  targetPath: string;
  targetLabel: string;
  previewTitle: string;
  previewUrl: string;
  previewHighlight: string;
  previewBadges: string[];
  tip: string;
  steps: string[];
}

export const TUTORIAL_TABS: TutorialTab[] = [
  {
    id: 'mulai',
    tabLabel: '1. Persiapan Awal',
    heading: 'Langkah Pertama Sebelum Mulai Menggunakan Aplikasi:',
    summary: 'Atur data dasar bimbel satu kali saja agar jadwal, tagihan, dan pendaftaran bisa langsung dipakai.',
    targetPath: '/academic-master',
    targetLabel: 'Buka Pengaturan Pelajaran',
    previewTitle: 'Menu Master Akademik & Paket Belajar',
    previewUrl: 'Menu Samping → Akademik → Master Akademik',
    previewHighlight: 'Contoh: Buat Tahun Ajaran "2026/2027", Program "UTBK / TOEFL", & Mapel "Matematika"',
    previewBadges: ['1. Pilih Cabang', '2. Isi Mapel & Program', '3. Buat Paket Harga'],
    tip: 'Kalau Anda pemilik bimbel yang punya beberapa cabang, pastikan cabang yang dipilih di pojok kiri atas sudah benar sebelum mengisi data.',
    steps: [
      'Lihat pojok kiri atas layar: pilih nama cabang bimbel yang sedang Anda kelola.',
      'Buka menu Master Akademik di sebelah kiri, lalu tambahkan Tahun Ajaran yang sedang berjalan (misalnya 2026/2027) dan klik Aktifkan.',
      'Di halaman yang sama, tambahkan daftar Program Belajar (misalnya SD, SMP, SMA, atau TOEFL) dan daftar Mata Pelajaran.',
      'Buka menu Paket & Kuota untuk membuat daftar paket bimbel beserta harganya (misalnya: Paket 10 Pertemuan — Rp 1.500.000).',
      'Jika ada admin cabang atau staf lain yang ikut membantu, buatkan akun login mereka di menu Manajemen Pengguna.',
    ],
  },
  {
    id: 'crm',
    tabLabel: '2. Pendaftar Baru',
    heading: 'Cara Mengurus Calon Siswa yang Baru Mendaftar:',
    summary: 'Semua orang yang mengisi formulir daftar di website otomatis masuk ke sini, jadi Anda tidak perlu catat ulang.',
    targetPath: '/leads',
    targetLabel: 'Buka Daftar Calon Siswa',
    previewTitle: 'Daftar Calon Siswa (Dari Website & Input Manual)',
    previewUrl: 'Menu Samping → CRM & Pemasaran → Leads Pipeline',
    previewHighlight: 'Contoh: "Budi Santoso (0812-xxxx)" baru daftar lewat Website → Status: Baru',
    previewBadges: ['Masuk Otomatis', 'Hubungi via WA', 'Jadikan Siswa Aktif'],
    tip: 'Anda bisa mengatur kolom apa saja yang muncul di halaman daftar website (misal: wajib isi email atau tidak) lewat menu Integrasi & Cabang → Atur Form Daftar.',
    steps: [
      'Setiap ada calon siswa mengisi form daftar di website EduA, datanya langsung muncul di menu Leads Pipeline dengan status "Baru".',
      'Jika ada yang mendaftar langsung datang ke tempat atau lewat WhatsApp, klik tombol "+ Tambah Prospek" untuk mencatatnya.',
      'Hubungi calon siswa tersebut lewat WhatsApp, lalu ubah statusnya menjadi "Dihubungi" atau "Jadwal Trial" supaya tim lain tahu progresnya.',
      'Kalau calon siswa sudah setuju bergabung, klik tombol "Konversi ke Siswa" agar datanya resmi pindah ke daftar Siswa Aktif.',
      'Kabar baik: jika calon siswa langsung membayar paket lewat website, statusnya otomatis berubah menjadi Siswa Aktif tanpa perlu Anda klik manual.',
    ],
  },
  {
    id: 'jadwal',
    tabLabel: '3. Jadwal & Absen',
    heading: 'Cara Mengatur Jadwal Les & Laporan Belajar Tutor:',
    summary: 'Catat jadwal kelas, atur guru pengganti jika berhalangan, dan tulis laporan belajar agar bisa dibaca orang tua.',
    targetPath: '/schedule-board',
    targetLabel: 'Buka Jadwal Kelas',
    previewTitle: 'Papan Jadwal Kelas & Jurnal Mengajar',
    previewUrl: 'Menu Samping → Akademik & Jadwal → Schedule Board',
    previewHighlight: 'Contoh: Senin 16:00 • Bahasa Inggris • Tutor: Kak Rina • Siswa: Budi Santoso',
    previewBadges: ['Atur Jadwal', 'Guru Pengganti', 'Laporan ke Orang Tua'],
    tip: 'Setiap catatan yang ditulis tutor di Jurnal Mengajar akan langsung bisa dilihat oleh orang tua siswa di website Portal Siswa.',
    steps: [
      'Buka menu Schedule Board untuk membuat jadwal les baru (pilih nama siswa, mata pelajaran, nama tutor, serta hari dan jamnya).',
      'Jika suatu hari tutor berhalangan hadir, buka menu Substitute Tutor untuk menunjuk guru pengganti agar kelas tetap berjalan.',
      'Setelah sesi les selesai, buka menu Jurnal Mengajar lalu tandai kehadiran siswa dan tuliskan catatan perkembangan belajarnya.',
      'Catatan tersebut otomatis tersimpan di riwayat siswa dan langsung tampil di halaman Portal Orang Tua pada website.',
      'Untuk absensi datang/pulang staf dan tutor harian di kantor cabang, gunakan menu Presensi & Rekap.',
    ],
  },
  {
    id: 'keuangan',
    tabLabel: '4. Tagihan & Gaji',
    heading: 'Cara Mengurus Tagihan Siswa, Pembayaran & Gaji Tutor:',
    summary: 'Semua uang masuk dari tagihan siswa dan uang keluar untuk gaji tutor otomatis tercatat rapi di laporan keuangan.',
    targetPath: '/billing',
    targetLabel: 'Buka Tagihan & Pembayaran',
    previewTitle: 'Tagihan Siswa & Laporan Keuangan Otomatis',
    previewUrl: 'Menu Samping → Keuangan → Tagihan & Pembayaran',
    previewHighlight: 'Tagihan Lunas (Tunai / Transfer / Website) → Otomatis Masuk Laporan Laba Rugi',
    previewBadges: ['Buat Tagihan', 'Terima Bayar', 'Hitung Gaji Tutor'],
    tip: 'Anda tidak perlu paham akuntansi rumit. Setiap kali tagihan dibayar atau gaji tutor dibayarkan, sistem otomatis mencatatnya ke buku kas dan laporan laba rugi.',
    steps: [
      'Untuk membuat tagihan baru, buka menu Paket & Kuota (daftarkan siswa ke paket) atau buat langsung di menu Tagihan & Pembayaran.',
      'Jika siswa membayar tunai atau transfer di kasir, klik tombol "Catat Bayar" pada tagihannya dan pilih metode pembayarannya.',
      'Jika siswa membayar lewat website Portal Siswa, status tagihannya otomatis berubah menjadi "Lunas" di sini tanpa perlu input ulang.',
      'Di akhir bulan, buka menu Payroll & Slip Gaji untuk melihat jumlah sesi mengajar tiap tutor dan membayarkan honornya.',
      'Untuk melihat total pemasukan, pengeluaran, dan keuntungan bimbel, cukup buka menu Laba Rugi & Neraca.',
    ],
  },
  {
    id: 'ekosistem',
    tabLabel: '5. Ujian TOEFL',
    heading: 'Cara Mengirim Siswa ke Aplikasi Ujian & Menerima Nilainya:',
    summary: 'Tidak perlu mengetik atau upload file Excel berkali-kali ke aplikasi ujian. Cukup kirim dari sini dengan 1 klik.',
    targetPath: '/ecosystem',
    targetLabel: 'Buka Pengaturan Ujian & Website',
    previewTitle: 'Hubungkan Siswa ke Ruang Ujian TOEFL',
    previewUrl: 'Menu Samping → Pengaturan → Integrasi & Cabang',
    previewHighlight: 'Pilih Sesi Ujian → Klik "Kirim Siswa Aktif ke Exam" → Nilai Otomatis Masuk Sini',
    previewBadges: ['Kirim Peserta 1 Klik', 'Siswa Ujian di CBT', 'Nilai Masuk Otomatis'],
    tip: 'Pastikan aplikasi Ujian (EduA Exam) sedang menyala sebelum Anda menekan tombol Kirim Siswa Aktif ke Exam.',
    steps: [
      'Pastikan siswa yang akan ikut ujian sudah terdaftar sebagai Siswa Aktif di menu Direktori Siswa dan memiliki Nomor Induk (NIS).',
      'Buka menu Integrasi & Cabang (menu ini khusus muncul untuk akun Pemilik/Owner), lalu pilih tab "EduA Exam (TOEFL CBT)".',
      'Pada bagian "Sinkron Peserta ke EduA Exam", pilih nama sesi ujian tujuan dari daftar yang tersedia.',
      'Klik tombol hijau "Kirim Siswa Aktif ke Exam". Semua data siswa langsung masuk ke aplikasi ujian tanpa perlu import Excel.',
      'Setelah siswa selesai mengerjakan ujian di aplikasi ujian, skor TOEFL mereka otomatis dikirim balik dan muncul di tabel Hasil Ujian.',
    ],
  },
  {
    id: 'ortu',
    tabLabel: '6. Portal Orang Tua',
    heading: 'Cara Orang Tua Melihat Laporan Belajar, Nilai & Tagihan:',
    summary: 'Orang tua tidak perlu tanya admin terus-menerus. Mereka bisa cek sendiri lewat website resmi bimbel.',
    targetPath: '/students',
    targetLabel: 'Buka Direktori Siswa',
    previewTitle: 'Akses Portal Orang Tua di Website EduA',
    previewUrl: 'Website Company Profile → Klik "Masuk" → Pilih "Siswa / Orang Tua"',
    previewHighlight: 'Login cukup pakai Email/NIS + Kode Akses Wali (6 angka, contoh: 482910)',
    previewBadges: ['Laporan Belajar', 'Skor TOEFL', 'Bayar Tagihan Online'],
    tip: 'Setiap siswa punya Kode Akses Wali berisi 6 angka di halaman Direktori Siswa. Berikan kode ini kepada orang tua agar bisa login dengan aman.',
    steps: [
      'Buka menu Direktori Siswa untuk melihat Nomor Induk (NIS) dan Kode Akses Wali (6 angka) milik masing-masing siswa.',
      'Bagikan alamat website EduA beserta NIS/Email dan Kode Akses 6 angka tersebut kepada siswa atau orang tua melalui WhatsApp.',
      'Minta orang tua membuka website, klik tombol "Masuk", lalu pilih tab "Siswa / Orang Tua".',
      'Setelah berhasil masuk, orang tua bisa langsung melihat daftar pertemuan, catatan guru, nilai ujian TOEFL, dan tagihan yang belum dibayar.',
      'Orang tua juga bisa langsung membayar tagihan dari halaman tersebut, dan pembayarannya otomatis tercatat lunas di EduA Management.',
    ],
  },
];

function TutorialPreviewMockup({ tab }: { tab: TutorialTab }) {
  const [simStep, setSimStep] = useState<number>(0);

  // Reset simulator state when switching tabs cleanly via key on component or local effect
  const renderInteractiveDemo = () => {
    if (tab.id === 'mulai') {
      const stages = [
        { label: 'Cabang: EduA Cabang 1', detail: 'Cabang aktif terpilih di pojok kiri atas.', badge: 'Cabang Siap' },
        { label: 'Tahun Ajaran 2026/2027 (Aktif)', detail: 'Program SD/SMP/SMA & Mapel Matematika tersimpan.', badge: 'Akademik Siap' },
        { label: 'Paket 10 Pertemuan — Rp 1.500.000', detail: 'Paket & harga siap dipilih saat siswa mendaftar.', badge: 'Siap Jual' },
      ];
      const current = stages[simStep % stages.length];
      return (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {tab.previewBadges.map((b, idx) => (
              <button
                key={b}
                type="button"
                onClick={() => setSimStep(idx)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                  simStep % stages.length === idx
                    ? 'bg-edua-navy text-white shadow-xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
                }`}
              >
                <CheckCircle2 className={`h-3 w-3 ${simStep % stages.length === idx ? 'text-emerald-300' : 'text-emerald-500'}`} />
                {b}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-edua-navy/20 bg-white p-3 dark:border-blue-500/30 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-edua-navy dark:text-blue-300">{current.label}</span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">{current.badge}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{current.detail}</p>
          </div>
        </div>
      );
    }

    if (tab.id === 'crm') {
      const statuses = [
        { name: 'Baru (Dari Website)', color: 'bg-blue-50 text-blue-700 border-blue-200', btn: 'Hubungi via WA →' },
        { name: 'Dihubungi (Follow Up)', color: 'bg-amber-50 text-amber-800 border-amber-200', btn: 'Jadwalkan Trial →' },
        { name: 'Jadwal Trial', color: 'bg-purple-50 text-purple-700 border-purple-200', btn: 'Konversi ke Siswa Aktif ✓' },
        { name: 'Siswa Aktif (NIS: EDUA-2601)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', btn: 'Ulangi Simulasi ↺' },
      ];
      const st = statuses[simStep % statuses.length];
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Budi Santoso · 0812-8899-xxxx</div>
              <span className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-all ${st.color}`}>
                {st.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSimStep((s) => (s + 1) % statuses.length)}
              className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-edua-navy-dark"
            >
              <Play className="h-3 w-3" /> {st.btn}
            </button>
          </div>
        </div>
      );
    }

    if (tab.id === 'jadwal') {
      const states = [
        { label: 'Terjadwal • Tutor: Kak Rina', note: 'Klik tombol di kanan untuk simulasi absen atau ganti tutor.', badge: 'bg-blue-50 text-blue-700' },
        { label: 'Diganti • Tutor Pengganti: Kak Fajar', note: 'Pengajuan izin disetujui, honor sesi otomatis dialihkan ke Kak Fajar.', badge: 'bg-amber-50 text-amber-800' },
        { label: 'Selesai • Catatan Terkirim ke Ortu', note: '"Budi sudah lancar tenses & reading." → Langsung tampil di Portal Siswa!', badge: 'bg-emerald-50 text-emerald-700' },
      ];
      const s = states[simStep % states.length];
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Senin 16:00 • Bahasa Inggris (Budi)</div>
              <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${s.badge}`}>{s.label}</span>
            </div>
            <button
              type="button"
              onClick={() => setSimStep((v) => (v + 1) % states.length)}
              className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-edua-navy-dark"
            >
              <Play className="h-3 w-3" /> Simulasikan Status
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{s.note}</p>
        </div>
      );
    }

    if (tab.id === 'keuangan') {
      const paid = simStep % 2 === 1;
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">Tagihan #INV-2026-01 · Rp 1.500.000</div>
              <div className="mt-1 flex items-center gap-2 text-[11px]">
                <span className={`rounded-full px-2 py-0.5 font-bold ${paid ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {paid ? 'Lunas (Auto-Jurnal Kas + Pendapatan)' : 'Belum Bayar'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSimStep((v) => v + 1)}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white transition ${
                paid ? 'bg-slate-700 hover:bg-slate-800' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {paid ? 'Reset Simulasi ↺' : 'Simulasikan Bayar Lunas ✓'}
            </button>
          </div>
        </div>
      );
    }

    if (tab.id === 'ekosistem') {
      const phases = [
        { title: '12 Siswa Aktif siap dikirim ke Sesi TOEFL Batch 1', badge: 'Siap Sinkron', btn: 'Kirim ke EduA Exam →' },
        { title: 'Peserta masuk ke EduA Exam CBT & mengerjakan soal...', badge: 'Sedang Ujian', btn: 'Tarik Skor TOEFL →' },
        { title: 'Skor Budi Santoso: 540 (Listening 54, Structure 55, Reading 53)', badge: 'Tersinkron ✓', btn: 'Ulangi ↺' },
      ];
      const p = phases[simStep % phases.length];
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">{p.title}</div>
              <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">{p.badge}</span>
            </div>
            <button
              type="button"
              onClick={() => setSimStep((v) => (v + 1) % phases.length)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
            >
              <Play className="h-3 w-3" /> {p.btn}
            </button>
          </div>
        </div>
      );
    }

    // ortu
    const views = [
      { title: 'Login Portal: Email/NIS + Sandi Awal (12345) / Kode Wali', desc: 'Klik tombol di kanan untuk melihat tampilan setelah orang tua/siswa masuk.', btn: 'Simulasikan Masuk →' },
      { title: 'Dashboard Siswa: Hadir 8/10 • TOEFL 540 • Tagihan Lunas ✓', desc: 'Orang tua bisa pantau catatan tutor, ikut event liburan, & beri ulasan bintang.', btn: 'Kembali ke Login ↺' },
    ];
    const v = views[simStep % views.length];
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold text-slate-900 dark:text-white">{v.title}</div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{v.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => setSimStep((s) => (s + 1) % views.length)}
            className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-edua-navy-dark"
          >
            <Play className="h-3 w-3" /> {v.btn}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-700 dark:bg-slate-800/70">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="truncate rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {tab.previewUrl}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
          <Sparkles className="h-3 w-3" /> Simulasi Interaktif
        </span>
      </div>

      <div className="bg-edua-navy px-4 py-2 text-white flex items-center justify-between">
        <span className="text-xs font-bold tracking-tight">{tab.previewTitle}</span>
        <span className="text-[10px] text-white/75">Klik tombol untuk mencoba alur</span>
      </div>

      <div className="p-3.5">{renderInteractiveDemo()}</div>
    </div>
  );
}

export function TutorialContentCard({
  onNavigate,
  compact = false,
}: {
  onNavigate?: (path: string) => void;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(TUTORIAL_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const current = TUTORIAL_TABS[activeIndex];

  const totalStepsCount = TUTORIAL_TABS.reduce((acc, t) => acc + t.steps.length, 0);
  const completedStepsCount = TUTORIAL_TABS.reduce(
    (acc, t) => acc + t.steps.filter((_, i) => checkedSteps[`${t.id}:${i}`]).length,
    0
  );
  const progressPercent = totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  const toggleStep = (tabId: string, stepIdx: number) => {
    const key = `${tabId}:${stepIdx}`;
    setCheckedSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(TUTORIAL_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const resetProgress = () => {
    setCheckedSteps({});
    try {
      localStorage.removeItem(TUTORIAL_PROGRESS_KEY);
    } catch {
      // ignore
    }
  };

  const handleGo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigate(path);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Interactive Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
            Progres Checklist: {completedStepsCount}/{totalStepsCount} ({progressPercent}%)
          </span>
          <div className="h-2 flex-1 max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        {completedStepsCount > 0 && (
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
          >
            <RotateCcw className="h-3 w-3" /> Reset Checklist
          </button>
        )}
      </div>

      {/* Horizontal Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 px-5 pt-2 dark:border-slate-800">
        {TUTORIAL_TABS.map((t, idx) => {
          const active = idx === activeIndex;
          const tabDone = t.steps.every((_, sIdx) => checkedSteps[`${t.id}:${sIdx}`]);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-edua-navy text-edua-navy dark:border-blue-400 dark:text-blue-300'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span>{t.tabLabel}</span>
              {tabDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className={compact ? 'max-h-[65vh] overflow-y-auto p-5' : 'p-6'}>
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{current.heading}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {current.summary}
        </p>

        <TutorialPreviewMockup key={current.id} tab={current} />

        <div className="mt-3 mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500">
          <span>Checklist Langkah (klik untuk menandai sudah dipraktikkan):</span>
          <span>
            {current.steps.filter((_, i) => checkedSteps[`${current.id}:${i}`]).length}/{current.steps.length} selesai
          </span>
        </div>

        <ol className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {current.steps.map((step, i) => {
            const isChecked = Boolean(checkedSteps[`${current.id}:${i}`]);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => toggleStep(current.id, i)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    isChecked
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200'
                      : 'border-slate-200/80 bg-white hover:border-edua-navy/30 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  {isChecked ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <span className={isChecked ? 'line-through opacity-80' : ''}>{step}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <span className="font-bold">Tips: </span>
            {current.tip}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((v) => Math.max(0, v - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={activeIndex === TUTORIAL_TABS.length - 1}
              onClick={() => setActiveIndex((v) => Math.min(TUTORIAL_TABS.length - 1, v + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleGo(current.targetPath)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-edua-navy-dark"
          >
            <span>{current.targetLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OnboardingTutorialModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: (dontShowAgain?: boolean) => void;
}) {
  const navigate = useNavigate();
  const [dontShowAgain, setDontShowAgain] = useState(true);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Colored Top Banner */}
        <div className="flex items-start justify-between gap-3 border-b border-rose-100 bg-rose-50/90 px-5 py-4 dark:border-rose-900/40 dark:bg-rose-950/30">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-edua-red dark:bg-rose-900/50">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-edua-red dark:text-rose-300">
                Selamat Datang! Panduan Mudah EduA Management
              </h2>
              <p className="mt-0.5 text-xs text-rose-700/90 dark:text-rose-200/80">
                Baru pertama kali memakai sistem ini? Pilih tab di bawah untuk melihat cara pakainya langkah demi langkah.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose(dontShowAgain)}
            aria-label="Tutup Panduan"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/70 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <TutorialContentCard
          compact
          onNavigate={(path) => {
            onClose(dontShowAgain);
            navigate(path);
          }}
        />

        {/* Bottom Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/50">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-slate-300 text-edua-navy focus:ring-edua-navy"
            />
            <span>Jangan tampilkan otomatis lagi saat login</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose(dontShowAgain);
                navigate('/panduan');
              }}
              className="text-xs font-bold text-edua-navy hover:underline dark:text-blue-300"
            >
              Buka Halaman Panduan
            </button>
            <button
              type="button"
              onClick={() => onClose(dontShowAgain)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Mengerti &amp; Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
