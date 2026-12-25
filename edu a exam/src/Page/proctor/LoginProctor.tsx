import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';
import { EduAWaveFooter } from '../../components/common/EduABrand';

const FEATURE_PILLS = [
  'Monitoring Peserta Secara Real-Time',
  'Manajemen Sesi, Token & Bank Soal',
  'Rekapitulasi Skor & Export Laporan',
];

export const LoginProctor: React.FC = () => {
  const navigate = useNavigate();
  const [nomorInduk, setNomorInduk] = useState(
    () => localStorage.getItem('edua_exam_remember_proctor') || ''
  );
  const [kataSandi, setKataSandi] = useState('');
  const [rememberSession, setRememberSession] = useState(
    () => !!localStorage.getItem('edua_exam_remember_proctor')
  );
  const [showPassword, setShowPassword] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login-proctor', {
        nomor_induk: nomorInduk.trim(),
        kata_sandi: kataSandi,
      });

      const { token, proctor } = response.data;
      localStorage.setItem('proctor_token', token);
      localStorage.setItem('proctor_info', JSON.stringify(proctor));

      if (rememberSession) {
        localStorage.setItem('edua_exam_remember_proctor', nomorInduk.trim());
      } else {
        localStorage.removeItem('edua_exam_remember_proctor');
      }

      navigate('/proctor/dashboard');
    } catch (err: any) {
      console.error('[PROCTOR LOGIN ERROR]', err);
      let msg =
        err.response?.data?.message ||
        'Gagal masuk. Periksa kembali akun dan kata sandi Anda.';

      if (typeof msg === 'string') {
        const lowerMsg = msg.toLowerCase();
        if (lowerMsg.includes('duplicate entry')) {
          if (lowerMsg.includes('email')) {
            msg = 'Email ini sudah terdaftar. Silakan gunakan email lain.';
          } else {
            msg = 'Data yang Anda masukkan sudah terdaftar di sistem.';
          }
        } else if (
          lowerMsg.includes('not found') ||
          lowerMsg.includes('invalid') ||
          lowerMsg.includes('wrong')
        ) {
          msg = 'Username atau kata sandi yang Anda masukkan tidak valid.';
        } else if (lowerMsg.includes('er_') || lowerMsg.includes('sql')) {
          msg = 'Terjadi kendala pada server (Database Error). Silakan periksa koneksi backend.';
        }
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 48%, #FFF1F2 100%)',
      }}
    >
      {/* Gelombang bersih bernuansa biru & merah EduA */}
      <EduAWaveFooter />

      {/* Container lebih lebar & dua kolom sejajar vertikal */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-12 lg:gap-16 lg:px-14">
        {/* Sisi Kiri — Branding & Ringkasan Fitur */}
        <div className="flex flex-col items-start lg:col-span-7">
          <img
            src="/logo-edua.png"
            alt="EduA Indonesia"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="-ml-5 h-52 w-auto object-contain mix-blend-multiply sm:-ml-7 sm:h-60"
          />

          <div className="-mt-6 space-y-2.5 sm:-mt-8">
            <div className="text-sm font-extrabold uppercase tracking-[0.22em] text-[#1D3587]">
              EduA Exam System
            </div>
            <h1 className="max-w-xl text-2xl font-bold leading-snug text-slate-800 sm:text-3xl">
              Platform Ujian Berbasis Komputer Terpadu
            </h1>
          </div>

          <div className="mt-7 flex flex-col items-start gap-2.5">
            {FEATURE_PILLS.map((label) => (
              <div
                key={label}
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm shadow-blue-900/5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sisi Kanan — Kartu Login */}
        <div className="relative w-full lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] opacity-60 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(29, 53, 135, 0.18), transparent 60%), radial-gradient(circle at 80% 85%, rgba(228, 26, 44, 0.12), transparent 60%)',
            }}
          />
          <div className="rounded-2xl border border-slate-200/70 bg-white p-8 shadow-2xl shadow-blue-950/10 sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Masuk ke <span className="text-[#E41A2C]">Edu</span>
              <span className="text-[#1D3587]">A</span> Exam
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Gunakan akun pengawas terdaftar untuk mengakses dashboard.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-semibold text-[#C81E1E]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-[13px] font-medium text-[#1D3587]">
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" className="mt-7 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Username / NIP Pengawas
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="admin / nama@edua.id"
                    value={nomorInduk}
                    onChange={(e) => setNomorInduk(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-[#1D3587]/12"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMsg('Silakan hubungi Admin EduA untuk reset kata sandi akun pengawas.')
                    }
                    className="text-[13px] font-semibold text-[#1D3587] hover:underline cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan kata sandi"
                    value={kataSandi}
                    onChange={(e) => setKataSandi(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-[#1D3587]/12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#1D3587] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-sm font-medium text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#1D3587]"
                />
                <span>Ingat saya</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D3587] to-[#2B52C4] py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-65"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                  </>
                ) : (
                  <>
                    Masuk <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs font-medium text-slate-500">
              © 2026 EduA Indonesia
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
