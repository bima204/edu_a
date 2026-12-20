import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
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
          const programs: ProgramItem[] = cfg.program || [];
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
    <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1040px] lg:min-h-[670px] bg-white rounded-[2rem] edua-card-shadow border border-slate-200/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Photo Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative h-full overflow-hidden flex-col justify-between p-9 text-white">
          <img
            src="/images/program-sma-utbk.jpg"
            alt="Program bimbingan belajar EduA Indonesia"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(175deg, ${tema.primaryDark}cc 0%, ${tema.primaryDark}99 42%, ${tema.primaryDark}ee 100%)`,
            }}
          />

          <div className="relative z-10">
            <div className="inline-block bg-white/95 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-md">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            <div>
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white mb-3"
                style={{ backgroundColor: tema.accentColor }}
              >
                {formConfig.badge}
              </span>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
                Mulai perjalanan belajar lebih percaya diri.
              </h2>
              <p className="text-white/80 text-sm mt-2 leading-relaxed">
                Tersedia program privat & kelompok kecil untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/15">
              {formConfig.highlights.map((item) => (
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
              <Link
                to="/login"
                className="py-2 rounded-full text-xs font-bold text-center text-slate-600 hover:text-slate-900 transition-colors"
              >
                Masuk Portal
              </Link>
              <div
                className="py-2 rounded-full text-xs font-bold text-center text-white shadow-xs"
                style={{ backgroundColor: tema.primaryDark }}
              >
                Daftar Program
              </div>
            </div>

            <div className="mb-5">
              <h1 className="text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 tracking-tight">
                {formConfig.title}
              </h1>
              <p className="text-sm text-slate-500 mt-1">{formConfig.subtitle}</p>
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
                            NIS: <strong className="font-mono text-blue-800">{studentAccount.nis}</strong>
                          </span>
                          <span>
                            Kode Akses Wali:{' '}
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
                    {formConfig.showCabang && cabangList.length > 0 && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Cabang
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
                  className="w-full mt-2 flex items-center justify-between pl-6 pr-2 py-2.5 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                  style={{
                    background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
                  }}
                >
                  <span>{loading ? 'Mengirim...' : formConfig.submitLabel}</span>
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: tema.accentColor }}
                  >
                    <ArrowRight className="w-4 h-4 text-white" />
                  </span>
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>{footer.copyright}</span>
            <Link
              to="/login"
              className="font-bold hover:underline"
              style={{ color: tema.primaryDark }}
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthRegister;
