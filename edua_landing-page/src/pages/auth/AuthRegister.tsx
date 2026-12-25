import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Mail,
  Phone,
  Star,
  User,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

interface CabangItem {
  id: number;
  kode: string;
  nama: string;
}

interface ProgramItem {
  id: number;
  nama: string;
  deskripsi?: string;
}

interface PaketItem {
  id: number;
  program_id: number | null;
  nama: string;
  harga: number;
}

interface SumberItem {
  id: number;
  nama: string;
}

interface CustomFieldItem {
  id: string;
  label: string;
  type: 'text' | 'select';
  placeholder?: string;
  options?: string[];
  required: boolean;
}

interface FormConfig {
  badge: string;
  title: string;
  subtitle: string;
  submitLabel: string;
  showCabang: boolean;
  showProgram: boolean;
  showPaket: boolean;
  showJenjang: boolean;
  showMinatMapel?: boolean;
  showSumber?: boolean;
  showEmail: boolean;
  requireEmail: boolean;
  showNamaOrtu: boolean;
  requireNamaOrtu: boolean;
  showCatatan: boolean;
  customFields?: CustomFieldItem[];
  highlights: string[];
}

const DEFAULT_FORM_CONFIG: FormConfig = {
  badge: 'Pendaftaran Siswa Baru',
  title: 'Daftar Program Belajar EduA',
  subtitle: 'Isi data singkat di bawah untuk konsultasi program, penempatan kelas, dan aktivasi belajar.',
  submitLabel: 'Kirim Pendaftaran',
  showCabang: true,
  showProgram: true,
  showPaket: true,
  showJenjang: true,
  showMinatMapel: false,
  showSumber: true,
  showEmail: true,
  requireEmail: false,
  showNamaOrtu: true,
  requireNamaOrtu: false,
  showCatatan: true,
  customFields: [],
  highlights: [
    'Gratis konsultasi kebutuhan belajar',
    'Bisa pilih tatap muka atau online',
    'Langsung ditindaklanjuti tim akademik via WhatsApp',
  ],
};

const JENJANG_OPTIONS = ['SD / MI', 'SMP / MTs', 'SMA / SMK', 'Mahasiswa', 'Umum & Pegawai'];

export function AuthRegister() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema, footer } = data.settings;

  const [formConfig, setFormConfig] = useState<FormConfig>(DEFAULT_FORM_CONFIG);
  const [cabangList, setCabangList] = useState<CabangItem[]>([]);
  const [programList, setProgramList] = useState<ProgramItem[]>([]);
  const [paketList, setPaketList] = useState<PaketItem[]>([]);
  const [sumberList, setSumberList] = useState<SumberItem[]>([]);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [configOffline, setConfigOffline] = useState(false);

  const [form, setForm] = useState({
    nama_lengkap: '',
    telepon: '',
    email: '',
    cabang_id: '',
    program_id: '',
    paket_id: '',
    jenjang: 'SMA / SMK',
    nama_ortu: '',
    sumber_id: '',
    minat_mapel: '',
    catatan: '',
  });
  const [loading, setLoading] = useState(false);
  const [payingSandbox, setPayingSandbox] = useState(false);
  const [sandboxPayMsg, setSandboxPayMsg] = useState<string | null>(null);
  const [studentAccount, setStudentAccount] = useState<{
    nis: string;
    kode_akses_wali: string;
    nama_lengkap: string;
    email?: string | null;
  } | null>(null);
  const [enteringPortal, setEnteringPortal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchConfig = () => {
      api
        .get('/management/landing-config', { params: { _t: Date.now() } })
        .then((res) => {
          if (!active) return;
          const cfg = res.data || {};
          if (cfg.formConfig) {
            setFormConfig((prev) => ({ ...prev, ...cfg.formConfig }));
          }
          const cabangs: CabangItem[] = cfg.cabang || [];
          const rawPrograms: ProgramItem[] = cfg.program || [];
          const seenProg = new Set<string>();
          const programs: ProgramItem[] = [];
          for (const p of rawPrograms) {
            const cleanName = String(p.nama || '').replace(/\s*\(Cabang[^)]*\)\s*$/i, '').trim();
            const key = cleanName.toLowerCase();
            if (!key || seenProg.has(key)) continue;
            seenProg.add(key);
            programs.push({ ...p, nama: cleanName });
          }
          const pakets: PaketItem[] = cfg.paket || [];
          const sumbers: SumberItem[] = cfg.sumberProspek || [];
          setCabangList(cabangs);
          setProgramList(programs);
          setPaketList(pakets);
          setSumberList(sumbers);
          setForm((prev) => ({
            ...prev,
            cabang_id: prev.cabang_id || (cabangs[0] ? String(cabangs[0].id) : ''),
            program_id: prev.program_id || (programs[0] ? String(programs[0].id) : ''),
          }));
          setConfigOffline(false);
        })
        .catch(() => {
          if (active) setConfigOffline(true);
        });
    };

    fetchConfig();
    window.addEventListener('focus', fetchConfig);
    return () => {
      active = false;
      window.removeEventListener('focus', fetchConfig);
    };
  }, []);

  const filteredPakets = useMemo(() => {
    if (!form.program_id) return paketList;
    const pid = Number(form.program_id);
    const matches = paketList.filter((p) => p.program_id === pid || p.program_id === null);
    return matches.length > 0 ? matches : paketList;
  }, [paketList, form.program_id]);

  const selectedPaketObj = useMemo(
    () => paketList.find((p) => String(p.id) === form.paket_id) || null,
    [paketList, form.paket_id]
  );

  async function handleSandboxRegistrationPay() {
    if (!selectedPaketObj || Number(selectedPaketObj.harga) <= 0) return;
    setPayingSandbox(true);
    try {
      const res = await api.post('/payments/sandbox/checkout', {
        cabang_id: form.cabang_id ? Number(form.cabang_id) : undefined,
        nama_pembayar: form.nama_lengkap,
        email: form.email || undefined,
        telepon: form.telepon,
        nama_paket: selectedPaketObj.nama,
        nominal: Number(selectedPaketObj.harga),
        metode_pembayaran: 'qris_dinamis',
        simulateStatus: 'paid',
      });
      setSandboxPayMsg(res.data?.message || 'Pembayaran sandbox berhasil diproses.');
      if (res.data?.studentAccount) {
        const acct = res.data.studentAccount;
        setStudentAccount(acct);
        // Langsung login otomatis ke Portal Siswa (/siswa) setelah bayar
        try {
          const loginRes = await api.post('/management/portal-login', {
            identifier: acct.nis,
            kode_akses: acct.kode_akses_wali,
          });
          if (loginRes.data?.success && loginRes.data.token) {
            localStorage.setItem(TOKEN_KEY, loginRes.data.token);
            localStorage.setItem(USER_KEY, JSON.stringify({ ...loginRes.data.user, source: 'management' }));
            navigate('/siswa', { replace: true });
            return;
          }
        } catch {
          // Biarkan user melihat kredensial & tombol manual jika auto-login gagal
        }
      }
    } catch (err: any) {
      setSandboxPayMsg(err.response?.data?.message || 'Gagal memproses pembayaran sandbox.');
    } finally {
      setPayingSandbox(false);
    }
  }

  async function handleAutoLoginPortal() {
    if (!studentAccount) return;
    setEnteringPortal(true);
    try {
      const res = await api.post('/management/portal-login', {
        identifier: studentAccount.nis,
        kode_akses: studentAccount.kode_akses_wali,
      });
      if (res.data?.success && res.data.token) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify({ ...res.data.user, source: 'management' }));
        navigate('/siswa', { replace: true });
      }
    } catch {
      navigate('/login');
    } finally {
      setEnteringPortal(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const selectedProgram = programList.find((p) => String(p.id) === form.program_id);
      const selectedPaket = paketList.find((p) => String(p.id) === form.paket_id);

      const customAnswerList = (formConfig.customFields || [])
        .map((cf) => ({
          label: cf.label,
          value: customAnswers[cf.id] || '',
        }))
        .filter((a) => a.value.trim() !== '');

      const res = await api.post('/management/intake', {
        nama_lengkap: form.nama_lengkap,
        telepon: form.telepon,
        email: formConfig.showEmail ? form.email : undefined,
        cabang_id: formConfig.showCabang && form.cabang_id ? Number(form.cabang_id) : undefined,
        program_nama: formConfig.showProgram ? selectedProgram?.nama : undefined,
        paket_id: formConfig.showPaket && form.paket_id ? Number(form.paket_id) : undefined,
        paket_nama: formConfig.showPaket ? selectedPaket?.nama : undefined,
        jenjang: formConfig.showJenjang ? form.jenjang : undefined,
        nama_ortu: formConfig.showNamaOrtu ? form.nama_ortu : undefined,
        sumber_id: formConfig.showSumber && form.sumber_id ? Number(form.sumber_id) : undefined,
        minat_mapel: formConfig.showMinatMapel ? form.minat_mapel : undefined,
        custom_answers: customAnswerList.length > 0 ? customAnswerList : undefined,
        catatan: formConfig.showCatatan ? form.catatan : undefined,
      });

      if (res.data?.token && res.data?.user) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify({ ...res.data.user, source: 'management' }));
        navigate('/siswa', { replace: true });
        return;
      }

      setSubmittedMsg(
        res.data?.message ||
          'Pendaftaran berhasil dikirim! Tim EduA akan segera menghubungi via WhatsApp.'
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Pendaftaran gagal dikirim. Pastikan server Management aktif.'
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

      <div className="relative z-10 w-full max-w-[1040px] lg:min-h-[670px] rounded-[28px] border border-white/25 bg-white shadow-[0_36px_90px_-24px_rgba(4,12,40,0.7)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Cosmic Brand Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-panel flex-col justify-between p-9 text-white">
          <img
            src="/images/program-sma-utbk.jpg"
            alt="Program bimbingan belajar EduA Indonesia"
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

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-2xl border border-white/50 bg-white px-4 py-2.5 shadow-[0_14px_30px_-14px_rgba(6,16,40,0.5)]">
              <EduALogo logoUrl={umum.logoUrl || '/images/logo-edua.png'} size="sm" brandName={umum.namaBrand} />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-pill border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold backdrop-blur-md">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>4.9 / 5.0</span>
            </div>
          </div>

          <div className="relative z-10 my-auto py-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-pill border border-white/25 bg-white/10 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#e31e24]" aria-hidden="true" />
              {formConfig.badge}
            </div>
            <h2 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-balance">
              Mulai perjalanan belajar lebih percaya diri.
            </h2>
            <p className="text-white/80 text-[13px] leading-[1.7] max-w-sm">
              Tersedia program privat &amp; kelompok kecil untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.
            </p>

            <div className="space-y-3 pt-4 border-t border-white/15">
              {formConfig.highlights.map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[12px] font-medium text-white/90">
                  <span className="grid size-5 place-items-center rounded-full bg-white/15 text-[#ffd66b] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050d2a]/95 via-[#081542]/70 to-transparent"
          />
          <div className="relative z-10 flex items-center gap-2.5 text-[11.5px] font-semibold text-white/95">
            <span className="grid size-7 place-items-center rounded-full bg-white/15 border border-white/20 text-amber-300 shrink-0">
              <GraduationCap className="w-3.5 h-3.5" />
            </span>
            <span>SD · SMP · SMA · Mahasiswa · Umum &amp; Pegawai</span>
          </div>
        </div>

        {/* Right Clean Modern Form Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between overflow-y-auto bg-white"
        >
          <div>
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
            <div className="grid grid-cols-2 p-1 rounded-pill bg-surface border border-border mb-6">
              <Link
                to="/login"
                className="py-2 rounded-pill text-[12.5px] font-bold text-center text-slate-600 hover:text-[#142d88] transition-colors"
              >
                Masuk Portal
              </Link>
              <div className="py-2 rounded-pill bg-[#0f2167] text-white text-[12.5px] font-bold text-center shadow-[0_8px_18px_-8px_rgba(15,33,103,0.6)]">
                Daftar Siswa Baru
              </div>
            </div>

            <div className="mb-5">
              <h1 className="text-[26px] sm:text-[28px] font-bold text-slate-900 tracking-[-0.03em] leading-[1.15]">
                {formConfig.title}
              </h1>
              <p className="text-[13px] text-slate-600 mt-1.5 leading-[1.6]">{formConfig.subtitle}</p>
            </div>

            {configOffline && (
              <div className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
                Konfigurasi katalog dari EduA Management sedang tidak terjangkau; menampilkan form standar.
              </div>
            )}

            {error && (
              <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            {submittedMsg ? (
              <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Pendaftaran Terkirim!</h2>
                  <p className="text-sm text-slate-600 mt-1">{submittedMsg}</p>
                </div>
                {selectedPaketObj && Number(selectedPaketObj.harga) > 0 && !sandboxPayMsg && (
                  <div className="p-4 rounded-2xl bg-white border border-emerald-200 text-left space-y-2">
                    <div className="text-xs font-bold text-slate-700">
                      Paket dipilih: {selectedPaketObj.nama} — Rp {Number(selectedPaketObj.harga).toLocaleString('id-ID')}
                    </div>
                    <button
                      type="button"
                      disabled={payingSandbox}
                      onClick={handleSandboxRegistrationPay}
                      className="w-full py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-60"
                    >
                      {payingSandbox ? 'Memproses Pembayaran...' : 'Bayar Sekarang (Sandbox Gateway)'}
                    </button>
                  </div>
                )}
                {sandboxPayMsg && (
                  <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800 space-y-2">
                    <div>{sandboxPayMsg}</div>
                    {studentAccount && (
                      <div className="p-3 rounded-xl bg-white border border-blue-200 text-left text-slate-700 space-y-1.5">
                        <div className="font-extrabold text-slate-900">
                          Akun Portal Siswa Anda Sudah Aktif!
                        </div>
                        <div className="text-[11px]">
                          Simpan data berikut untuk login kapan saja guna melihat jadwal &amp; progres belajar:
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs pt-1">
                          <span>
                            Username: <strong className="font-mono text-blue-800">{form.nama_lengkap || studentAccount.nis}</strong>
                          </span>
                          <span>
                            NIS: <strong className="font-mono text-slate-700">{studentAccount.nis}</strong>
                          </span>
                          <span>
                            Sandi Sistem:{' '}
                            <strong className="font-mono text-emerald-700">{studentAccount.kode_akses_wali}</strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={enteringPortal}
                          onClick={handleAutoLoginPortal}
                          className="mt-2 w-full py-2 rounded-full text-xs font-bold text-white shadow-xs"
                          style={{ backgroundColor: tema.primaryDark }}
                        >
                          {enteringPortal ? 'Membuka Portal...' : 'Langsung Masuk ke Portal Siswa →'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    to="/"
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: tema.primaryDark }}
                  >
                    Kembali ke Beranda
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedMsg(null);
                      setSandboxPayMsg(null);
                      setForm((prev) => ({
                        ...prev,
                        nama_lengkap: '',
                        telepon: '',
                        email: '',
                        nama_ortu: '',
                        catatan: '',
                      }));
                    }}
                    className="px-5 py-2.5 rounded-full text-xs font-bold border border-slate-300 text-slate-700 hover:bg-white"
                  >
                    Daftar Siswa Lain
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.nama_lengkap}
                      onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                      placeholder="Nama siswa / peserta"
                      className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      No. WhatsApp *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={form.telepon}
                        onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                        placeholder="0812xxxx"
                        className="w-full pl-11 pr-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                      />
                    </div>
                  </div>

                  {formConfig.showEmail && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email {formConfig.requireEmail ? '*' : '(Opsional)'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required={formConfig.requireEmail}
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="email@aktif.com"
                          className="w-full pl-11 pr-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {(formConfig.showCabang || formConfig.showProgram) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {formConfig.showProgram && programList.length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Program Belajar
                        </label>
                        <select
                          value={form.program_id}
                          onChange={(e) =>
                            setForm({ ...form, program_id: e.target.value, paket_id: '' })
                          }
                          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                        >
                          {programList.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nama}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {formConfig.showCabang && cabangList.length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Pilih Cabang
                        </label>
                        <select
                          value={form.cabang_id}
                          onChange={(e) => setForm({ ...form, cabang_id: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                        >
                          {cabangList.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nama}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {formConfig.showPaket && filteredPakets.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Paket Belajar (Opsional)
                    </label>
                    <select
                      value={form.paket_id}
                      onChange={(e) => setForm({ ...form, paket_id: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    >
                      <option value="">-- Konsultasikan dengan Admin --</option>
                      {filteredPakets.map((pk) => (
                        <option key={pk.id} value={pk.id}>
                          {pk.nama} — Rp {Number(pk.harga).toLocaleString('id-ID')}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {(formConfig.showJenjang || formConfig.showNamaOrtu) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {formConfig.showJenjang && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Jenjang Belajar
                        </label>
                        <select
                          value={form.jenjang}
                          onChange={(e) => setForm({ ...form, jenjang: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                        >
                          {JENJANG_OPTIONS.map((j) => (
                            <option key={j} value={j}>
                              {j}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {formConfig.showNamaOrtu && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Orang Tua {formConfig.requireNamaOrtu ? '*' : '(Opsional)'}
                        </label>
                        <input
                          type="text"
                          required={formConfig.requireNamaOrtu}
                          value={form.nama_ortu}
                          onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })}
                          placeholder="Khusus SD / SMP / SMA"
                          className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                        />
                      </div>
                    )}
                  </div>
                )}

                {formConfig.showMinatMapel && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Minat Mata Pelajaran (Opsional)
                    </label>
                    <input
                      type="text"
                      value={form.minat_mapel}
                      onChange={(e) => setForm({ ...form, minat_mapel: e.target.value })}
                      placeholder="Misal: Matematika, Bahasa Inggris, UTBK"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                )}

                {formConfig.showSumber !== false && sumberList.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tahu EduA dari mana?
                    </label>
                    <select
                      value={form.sumber_id}
                      onChange={(e) => setForm({ ...form, sumber_id: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    >
                      <option value="">-- Pilih Sumber Informasi --</option>
                      {sumberList.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {(formConfig.customFields || []).map((cf) => (
                  <div key={cf.id}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {cf.label} {cf.required ? '*' : '(Opsional)'}
                    </label>
                    {cf.type === 'select' && (cf.options || []).length > 0 ? (
                      <select
                        required={cf.required}
                        value={customAnswers[cf.id] || ''}
                        onChange={(e) =>
                          setCustomAnswers((prev) => ({ ...prev, [cf.id]: e.target.value }))
                        }
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                      >
                        <option value="">-- Pilih --</option>
                        {(cf.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        required={cf.required}
                        value={customAnswers[cf.id] || ''}
                        onChange={(e) =>
                          setCustomAnswers((prev) => ({ ...prev, [cf.id]: e.target.value }))
                        }
                        placeholder={cf.placeholder || `Masukkan ${cf.label.toLowerCase()}`}
                        className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                      />
                    )}
                  </div>
                ))}

                {formConfig.showCatatan && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Catatan / Kebutuhan Belajar (Opsional)
                    </label>
                    <input
                      type="text"
                      value={form.catatan}
                      onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                      placeholder="Misal: fokus persiapan UTBK / TOEFL ITP, jadwal sore"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-[13px] font-bold text-white bg-[#0f2167] hover:bg-[#142d88] shadow-[0_14px_26px_-12px_rgba(15,33,103,0.6)] transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Mengirim...' : formConfig.submitLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-2 text-[11.5px] text-slate-500">
            <span>{footer.copyright || '© 2026 EduA Indonesia'}</span>
            <span>Pendaftaran Siswa Baru</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default AuthRegister;
