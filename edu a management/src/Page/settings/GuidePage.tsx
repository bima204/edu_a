import { useState } from 'react';
import { BookOpenCheck, PlayCircle, Layers, Globe, GraduationCap } from 'lucide-react';
import {
  OnboardingTutorialModal,
  TutorialContentCard,
  ONBOARDING_STORAGE_KEY,
} from '@/components/common/OnboardingTutorialModal';

export function GuidePage() {
  const [popupOpen, setPopupOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            <BookOpenCheck className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            <span>Panduan Penggunaan Sistem</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Penjelasan mudah dan langkah demi langkah untuk admin, tutor, dan pemilik bimbel.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            localStorage.removeItem(ONBOARDING_STORAGE_KEY);
            setPopupOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-edua-navy-dark"
        >
          <PlayCircle className="h-4 w-4" />
          <span>Tampilkan Popup Panduan</span>
        </button>
      </div>

      {/* Ringkasan 3 Aplikasi dengan bahasa sederhana */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-edua-navy dark:text-blue-300">
            <Layers className="h-4 w-4" />
            <span>1. EduA Management (Kantor Pusat)</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Tempat utama kerja admin dan pemilik bimbel: mengurus pendaftar baru, jadwal les, laporan tutor, tagihan siswa, gaji tutor, dan laporan keuangan.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Globe className="h-4 w-4" />
            <span>2. Website &amp; Portal Orang Tua</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Halaman depan untuk umum. Calon siswa bisa daftar langsung dari sini, dan orang tua bisa login untuk melihat perkembangan anak serta membayar tagihan.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
            <GraduationCap className="h-4 w-4" />
            <span>3. Aplikasi Ujian TOEFL (EduA Exam)</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Ruang ujian komputer untuk siswa. Daftar peserta bisa dikirim dari sini dengan 1 klik, dan nilai ujiannya otomatis kembali ke sini.
          </p>
        </div>
      </div>

      {/* Interactive Tabbed Tutorial Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <TutorialContentCard />
      </div>

      <OnboardingTutorialModal
        open={popupOpen}
        onClose={(dontShowAgain) => {
          if (dontShowAgain) {
            localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
          }
          setPopupOpen(false);
        }}
      />
    </div>
  );
}
