import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Star,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

export function AuthLogin() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema, hero, footer } = data.settings;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // 1. Coba login terpusat ke EduA Management (otomatis deteksi Tutor atau Siswa/Ortu)
      try {
        const mgmtRes = await api.post('/management/portal-login', {
          identifier: email.trim(),
          kode_akses: password.trim(),
        });
        if (mgmtRes.data?.success && mgmtRes.data.token) {
          const u = mgmtRes.data.user;
          localStorage.setItem(TOKEN_KEY, mgmtRes.data.token);
          localStorage.setItem(USER_KEY, JSON.stringify({ ...u, source: 'management' }));
          if (u.peran === 'tutor') {
            navigate('/tutor', { replace: true });
          } else {
            navigate('/siswa', { replace: true });
          }
          return;
        }
      } catch {
        // Lanjut cek akun lokal (Admin CMS / akun lokal lama)
      }

      // 2. Cek akun lokal (Admin CMS atau akun siswa lokal lama)
      const res = await api.post('/auth/login', { email: email.trim(), password });
      if (res.data?.success && res.data.token) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify({ ...res.data.user, source: 'local' }));
        if (res.data.user.peran === 'admin') {
          navigate('/admin', { replace: true });
        } else if (res.data.user.peran === 'tutor') {
          navigate('/tutor', { replace: true });
        } else {
          navigate('/siswa', { replace: true });
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Login gagal. Periksa Email / NIS / NIP dan kata sandi Anda.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1040px] lg:h-[670px] bg-white rounded-[2rem] edua-card-shadow border border-slate-200/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Photo Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative h-full overflow-hidden flex-col justify-between p-9 text-white">
          <img
            src={hero.gambarHeroUrl || '/images/hero-bimbel.jpg'}
            alt="Belajar bersama tutor EduA Indonesia"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(175deg, ${tema.primaryDark}cc 0%, ${tema.primaryDark}99 40%, ${tema.primaryDark}ee 100%)`,
            }}
          />

          {/* Top Logo Pill */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-md">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>4.9 / 5.0</span>
            </div>
          </div>

          {/* Bottom Copy */}
          <div className="relative z-10 space-y-5">
            <div>
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white mb-3"
                style={{ backgroundColor: tema.accentColor }}
              >
                SD · SMP · SMA · Mahasiswa · Umum
              </span>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
                Belajar lebih terarah, hasil lebih nyata.
              </h2>
              <p className="text-white/80 text-sm mt-2 leading-relaxed max-w-sm">
                Akses laporan perkembangan tutor, rekap nilai, kehadiran, dan status pembayaran dalam satu portal.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/15">
              {[
                'Laporan perkembangan belajar tiap pertemuan',
                'Tutor ramah & jadwal fleksibel',
                'Cek tagihan & konfirmasi pembayaran cepat',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs font-medium text-white/90">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Clean Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </Link>
              <div className="lg:hidden">
                <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
              </div>
            </div>

            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 border border-slate-200/70 mb-6">
              <div
                className="py-2 rounded-full text-xs font-bold text-center text-white shadow-xs"
                style={{ backgroundColor: tema.primaryDark }}
              >
                Masuk
              </div>
              <Link
                to="/daftar"
                className="py-2 rounded-full text-xs font-bold text-center text-slate-600 hover:text-slate-900 transition-colors"
              >
                Daftar Akun
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-4">
              <h1 className="text-2xl sm:text-[1.75rem] font-extrabold text-slate-900 tracking-tight">
                Selamat datang kembali
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Masuk dengan Email / NIS / NIP dan kata sandi (atau Kode Akses Wali 6 digit).
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email / NIS / NIP
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com, NIS, atau NIP"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kata Sandi / Kode Akses (6 digit)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-11 pr-12 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 flex items-center justify-between pl-6 pr-2 py-2.5 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                style={{
                  background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
                }}
              >
                <span>{loading ? 'Memproses...' : 'Masuk ke Portal'}</span>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: tema.accentColor }}
                >
                  <ArrowRight className="w-4 h-4 text-white" />
                </span>
              </button>
            </form>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>{footer.copyright}</span>
            <Link
              to="/daftar"
              className="font-bold hover:underline"
              style={{ color: tema.primaryDark }}
            >
              Belum punya akun? Daftar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLogin;
