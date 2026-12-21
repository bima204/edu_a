import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  Star,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

export function AuthLogin() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, hero, footer } = data.settings;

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
    <div className="relative min-h-screen overflow-hidden bg-hero flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Grid & Starlight Background */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[length:120px_120px] [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_85%)]"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-55"
        viewBox="0 0 1440 900"
        fill="none"
      >
        <circle cx="140" cy="140" r="2" fill="#ffffff" />
        <circle cx="290" cy="260" r="1.5" fill="#ffd66b" />
        <circle cx="1260" cy="150" r="2.2" fill="#ffffff" />
        <circle cx="1330" cy="340" r="1.5" fill="#ffd66b" />
        <circle cx="110" cy="680" r="2" fill="#ffffff" />
        <circle cx="1310" cy="760" r="2" fill="#93c5fd" />
        <circle
          cx="1320"
          cy="140"
          r="190"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.2"
          strokeDasharray="5 6"
        />
        <circle
          cx="110"
          cy="780"
          r="220"
          stroke="rgba(227,30,36,0.2)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
      </svg>

      <div className="relative z-10 w-full max-w-[1040px] rounded-[28px] border border-white/25 bg-white shadow-[0_36px_90px_-24px_rgba(4,12,40,0.7)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Cosmic Brand Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-panel flex-col justify-between p-9 text-white">
          <img
            src={hero.gambarHeroUrl || '/images/hero-bimbel.jpg'}
            alt="Belajar bersama tutor EduA Indonesia"
            className="absolute inset-0 w-full h-full object-cover object-top opacity-20 mix-blend-luminosity"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(227,30,36,0.32),transparent_68%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -bottom-20 size-72 rounded-full border border-white/15"
          />

          {/* Top Logo Pill */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-[16px] border border-white/40 bg-white px-3.5 py-2 shadow-[0_14px_30px_-14px_rgba(6,16,40,0.5)]">
              <EduALogo logoUrl={umum.logoUrl || '/images/logo-edua.png'} size="sm" brandName={umum.namaBrand} />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-pill border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold backdrop-blur-md">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>4.9 / 5.0</span>
            </div>
          </div>

          {/* Middle Hero Copy */}
          <div className="relative z-10 my-auto py-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-pill border border-white/25 bg-white/10 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#e31e24]" aria-hidden="true" />
              Portal Terpadu EduA
            </div>

            <h2 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-balance">
              Belajar lebih terarah, hasil lebih nyata.
            </h2>

            <p className="text-white/80 text-[13px] leading-[1.7] max-w-sm">
              Satu pintu untuk memantau jadwal kelas, laporan perkembangan tutor, modul belajar, hingga pembayaran.
            </p>

            <div className="space-y-3 pt-4 border-t border-white/15">
              {[
                'Laporan perkembangan belajar tiap pertemuan',
                'Sinkron jadwal tutor & kelas secara real-time',
                'Cek tagihan & konfirmasi pembayaran cepat',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[12px] font-medium text-white/90">
                  <span className="grid size-5 place-items-center rounded-full bg-white/15 text-[#ffd66b] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Pill */}
          <div className="relative z-10 flex items-center gap-2.5 text-[11px] font-semibold text-white/75">
            <span className="grid size-7 place-items-center rounded-full bg-[linear-gradient(150deg,#e31e24,#b91c1c)] text-white">
              <GraduationCap className="w-3.5 h-3.5" />
            </span>
            <span>SD · SMP · SMA · Mahasiswa · Umum &amp; Pegawai</span>
          </div>
        </div>

        {/* Right Clean Modern Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-pill border border-border bg-surface px-3.5 py-1.5 text-[12px] font-semibold text-ink-soft transition-colors hover:border-blue-border hover:bg-blue-soft hover:text-blue"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </Link>
              <div className="lg:hidden">
                <EduALogo logoUrl={umum.logoUrl || '/images/logo-edua.png'} size="sm" brandName={umum.namaBrand} />
              </div>
            </div>

            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 p-1 rounded-pill bg-surface border border-border mb-7">
              <div className="py-2 rounded-pill bg-[#0f2167] text-white text-[12.5px] font-bold text-center shadow-[0_8px_18px_-8px_rgba(15,33,103,0.6)]">
                Masuk Portal
              </div>
              <Link
                to="/daftar"
                className="py-2 rounded-pill text-[12.5px] font-bold text-center text-ink-muted hover:text-blue transition-colors"
              >
                Daftar Siswa Baru
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-6">
              <p className="inline-flex items-center gap-1.5 rounded-pill border border-accent/20 bg-accent-soft px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-accent-dark mb-3">
                <Sparkles className="w-3 h-3 text-accent" />
                Siswa · Orang Tua · Tutor · Admin
              </p>
              <h1 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-[-0.03em] leading-[1.15]">
                Selamat datang kembali
              </h1>
              <p className="text-[13px] text-ink-muted mt-1.5 leading-[1.6]">
                Masuk menggunakan Email / NIS / NIP dan kata sandi (atau Kode Akses Wali 6 digit).
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-[14px] bg-accent-soft border border-accent/25 text-[12px] font-semibold text-accent-dark">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11.5px] font-bold text-ink-soft mb-1.5">
                  Email / NIS / NIP
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com, NIS, atau NIP"
                    className="w-full pl-11 pr-4 py-3 rounded-[14px] bg-surface border border-border-strong text-[13px] text-ink placeholder:text-[#9aa6ba] focus:outline-none focus:bg-white focus:border-blue focus:ring-4 focus:ring-blue/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-ink-soft mb-1.5">
                  Kata Sandi / Kode Akses (6 digit)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-11 pr-12 py-3 rounded-[14px] bg-surface border border-border-strong text-[13px] text-ink placeholder:text-[#9aa6ba] focus:outline-none focus:bg-white focus:border-blue focus:ring-4 focus:ring-blue/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-ink-muted hover:bg-blue-soft hover:text-blue transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 flex items-center justify-between pl-6 pr-2 py-2.5 rounded-pill text-[13px] font-bold text-white bg-[linear-gradient(135deg,#0f2167_0%,#142d88_60%,#1e40af_100%)] shadow-[0_16px_30px_-14px_rgba(15,33,103,0.75)] transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:opacity-60 cursor-pointer"
              >
                <span>{loading ? 'Memproses...' : 'Masuk ke Portal'}</span>
                <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[linear-gradient(135deg,#e31e24,#b91c1c)] shadow-sm">
                  <ArrowRight className="w-4 h-4 text-white" />
                </span>
              </button>
            </form>
          </div>

          <div className="mt-8 pt-5 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11.5px] text-ink-muted">
            <span>{footer.copyright || '© 2026 EduA Indonesia'}</span>
            <Link to="/daftar" className="font-bold text-accent hover:text-accent-dark hover:underline">
              Belum punya akun? Daftar sekarang →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLogin;
