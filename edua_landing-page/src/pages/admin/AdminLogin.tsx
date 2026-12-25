import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ArrowLeft } from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import { WaveFooter } from '@/components/common/WaveBackground';

export function AdminLogin() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema, hero, footer } = data.settings;

  const [email, setEmail] = useState('owner@edua.id');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success && res.data.token) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        navigate('/admin/akun/hero', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login gagal. Periksa email dan kata sandi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen edua-hero-bg flex flex-col justify-between relative overflow-hidden">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left branding panel matching screenshot */}
          <div className="lg:col-span-6 space-y-5">
            <EduALogo logoUrl={umum.logoUrl} size="xl" brandName={umum.namaBrand} />
            <div>
              <p
                className="text-xs font-bold tracking-[0.22em] uppercase mb-2"
                style={{ color: tema.primaryColor }}
              >
                {hero.eyebrow || 'MANAGEMENT SYSTEM'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug max-w-md">
                {umum.tagline || 'Platform Manajemen Bimbingan Belajar Terpadu'}
              </h1>
            </div>

            <div className="flex flex-col items-start gap-2.5 pt-2">
              {(hero.badgeList || []).filter(Boolean).slice(0, 3).map((badge, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 border border-slate-200/80 shadow-sm text-xs sm:text-sm font-medium text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right floating login card matching screenshot */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[400px] bg-white rounded-3xl p-8 sm:p-9 edua-card-shadow border border-slate-100">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Masuk ke <span style={{ color: tema.accentColor }}>Edu</span>
                <span style={{ color: tema.primaryDark }}>A</span>
              </h2>
              <p className="text-sm text-slate-500 mt-1.5 mb-7">
                Gunakan akun terdaftar untuk mengakses workspace.
              </p>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@edua.id"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Kata Sandi
                    </label>
                    <span
                      className="text-xs font-medium cursor-help"
                      style={{ color: tema.primaryColor }}
                      title="Default: password123"
                    >
                      Lupa kata sandi?
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-0.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-600">Ingat saya</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
                >
                  <span>{loading ? 'Memproses...' : 'Masuk'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="text-center text-xs text-slate-400 mt-6">{footer.copyright}</p>
            </div>
          </div>
        </div>
      </main>

      <WaveFooter className="-mb-1" />
    </div>
  );
}

export default AdminLogin;
