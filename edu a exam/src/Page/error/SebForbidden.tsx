import React from 'react';
import { ShieldAlert, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SebForbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen edua-auth-bg text-slate-800 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="max-w-md w-full bg-white/95 backdrop-blur-md border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(30,58,138,0.16)] text-center space-y-6 relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-rose-50 text-rose-600 border border-rose-200/80">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200/80">
            HTTP 403 Access Denied
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-3">Akses Ditolak (SEB Required)</h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Halaman ujian <strong className="text-[#1E3A8A]">EduA Exam</strong> hanya dapat diakses melalui aplikasi <strong className="text-slate-700">Safe Exam Browser (SEB)</strong> yang telah terverifikasi.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#EEF3F9] border border-slate-200/80 text-left text-xs text-slate-600 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#1E3A8A]">
            <AlertTriangle className="w-4 h-4" />
            <span>Petunjuk Pengawas:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-slate-600">
            <li>Tutup browser standar (Chrome/Edge/Firefox).</li>
            <li>Buka berkas konfigurasi laboratorium <code>config_ujian_lab.seb</code>.</li>
            <li>Masukan sandi awal SEB yang diberikan pengawas di laboratorium.</li>
          </ul>
        </div>

        <button
          onClick={() => navigate('/student/login')}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl edua-btn-primary text-white font-semibold text-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Utama</span>
        </button>
      </div>
    </div>
  );
};
