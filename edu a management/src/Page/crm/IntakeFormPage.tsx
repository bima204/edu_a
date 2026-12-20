import { useEffect, useState } from 'react';
import { FileText, ExternalLink, Copy, CheckCircle2, Share2, Save, Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';

interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'select';
  placeholder?: string;
  options?: string[];
  required: boolean;
}

interface LandingFormConfig {
  badge: string;
  title: string;
  subtitle: string;
  submitLabel: string;
  publicFormUrl: string;
  showCabang: boolean;
  showProgram: boolean;
  showPaket: boolean;
  showJenjang: boolean;
  showMinatMapel: boolean;
  showSumber: boolean;
  showEmail: boolean;
  requireEmail: boolean;
  showNamaOrtu: boolean;
  requireNamaOrtu: boolean;
  showCatatan: boolean;
  customFields: CustomField[];
}

const DEFAULT_CONFIG: LandingFormConfig = {
  badge: 'Pendaftaran Siswa Baru',
  title: 'Daftar Program Belajar EduA',
  subtitle: 'Isi data singkat di bawah untuk konsultasi program, penempatan kelas, dan aktivasi belajar.',
  submitLabel: 'Kirim Pendaftaran',
  publicFormUrl: 'http://localhost:5175/daftar',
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
};

export function IntakeFormPage() {
  const [config, setConfig] = useState<LandingFormConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [newQLabel, setNewQLabel] = useState('');
  const [newQType, setNewQType] = useState<'text' | 'select'>('text');
  const [newQOptions, setNewQOptions] = useState('');
  const [newQRequired, setNewQRequired] = useState(false);

  const handleAddCustomField = () => {
    if (!newQLabel.trim()) return;
    const item: CustomField = {
      id: `q_${Date.now()}`,
      label: newQLabel.trim(),
      type: newQType,
      placeholder: newQType === 'text' ? `Masukkan ${newQLabel.trim().toLowerCase()}` : '',
      options:
        newQType === 'select'
          ? newQOptions
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean)
          : [],
      required: newQRequired,
    };
    setConfig((prev) => ({
      ...prev,
      customFields: [...(prev.customFields || []), item],
    }));
    setNewQLabel('');
    setNewQOptions('');
    setNewQRequired(false);
  };

  const handleRemoveCustomField = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      customFields: (prev.customFields || []).filter((f) => f.id !== id),
    }));
  };

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    api
      .get('/admin/landing-form-config')
      .then((res) => {
        if (res.data?.formConfig) {
          setConfig((prev) => ({ ...prev, ...res.data.formConfig }));
        }
      })
      .catch(() => {
        notify('err', 'Gagal memuat template formulir dari server.');
      })
      .finally(() => setLoading(false));
  }, []);

  const publicUrl = config.publicFormUrl || 'http://localhost:5175/daftar';
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Halo! Daftar bimbingan belajar EduA Indonesia melalui link ini: ${publicUrl}`
  )}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.post('/admin/landing-form-config', { formConfig: config });
      if (res.data?.formConfig) {
        setConfig((prev) => ({ ...prev, ...res.data.formConfig }));
      }
      notify('ok', res.data?.message || 'Template formulir berhasil disimpan & aktif di website!');
    } catch (err: any) {
      notify('err', err?.response?.data?.message || 'Gagal menyimpan template formulir.');
    } finally {
      setSaving(false);
    }
  };

  const toggleField = (key: keyof LandingFormConfig, val: boolean) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <FileText className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Formulir Pendaftaran Publik (Intake Form)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Atur template &amp; kolom formulir pendaftaran di Website Company Profile. Semua pendaftar otomatis masuk ke Leads Pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Terhubung ke Website /daftar
          </span>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-edua-navy-dark disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan Template'}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            toast.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          {/* Link Publik */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Link Publik Tanpa Login (Website Company Profile)</h2>
            <div className="flex items-center gap-2">
              <input
                value={config.publicFormUrl}
                onChange={(e) => setConfig({ ...config, publicFormUrl: e.target.value })}
                placeholder="http://localhost:5175/daftar"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-edua-navy px-3 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark"
              >
                {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Disalin' : 'Salin'}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka Formulir
              </a>
              <a
                href={waShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Share2 className="h-3.5 w-3.5" /> Bagikan via WhatsApp
              </a>
            </div>
          </div>

          {/* Template Teks */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Template Judul &amp; Tombol</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Judul Formulir</label>
                <input
                  value={config.title}
                  onChange={(e) => setConfig({ ...config, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600">Subjudul / Keterangan</label>
                <input
                  value={config.subtitle}
                  onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Label Badge</label>
                  <input
                    value={config.badge}
                    onChange={(e) => setConfig({ ...config, badge: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">Teks Tombol Kirim</label>
                  <input
                    value={config.submitLabel}
                    onChange={(e) => setConfig({ ...config, submitLabel: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Konfigurasi Field Formulir */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Konfigurasi Field Formulir</h2>
            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between">
                <span>
                  Nama Lengkap <span className="text-[10px] font-bold text-edua-red">(Wajib)</span>
                </span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex items-center justify-between">
                <span>
                  No. WhatsApp <span className="text-[10px] font-bold text-edua-red">(Wajib)</span>
                </span>
                <input type="checkbox" checked disabled />
              </label>
              {[
                ['showEmail', 'Email'],
                ['requireEmail', 'Wajibkan Email (jika tampil)'],
                ['showCabang', 'Pilihan Cabang'],
                ['showProgram', 'Pilihan Program Belajar'],
                ['showPaket', 'Pilihan Paket Belajar'],
                ['showJenjang', 'Jenjang Belajar (SD/SMP/SMA/Umum)'],
                ['showNamaOrtu', 'Nama Orang Tua'],
                ['requireNamaOrtu', 'Wajibkan Nama Orang Tua (jika tampil)'],
                ['showMinatMapel', 'Minat Mata Pelajaran'],
                ['showSumber', 'Tahu EduA dari mana? (Sumber Prospek)'],
                ['showCatatan', 'Catatan / Kebutuhan Belajar'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(config[key as keyof LandingFormConfig])}
                    onChange={(e) => toggleField(key as keyof LandingFormConfig, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-edua-navy focus:ring-edua-navy"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-edua-navy-dark disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Menyimpan...' : 'Simpan Template'}
              </button>
            </div>
          </div>

          {/* Pertanyaan Custom Tambahan */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-1 text-sm font-bold">Pertanyaan Custom Tambahan</h2>
            <p className="mb-3 text-xs text-slate-500">
              Tambahkan pertanyaan sendiri (misal: Target Skor TOEFL, Asal Sekolah, atau Jam Belajar).
            </p>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/50">
              <input
                value={newQLabel}
                onChange={(e) => setNewQLabel(e.target.value)}
                placeholder="Pertanyaan baru (mis. Asal Sekolah / Kampus)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newQType}
                  onChange={(e) => setNewQType(e.target.value as 'text' | 'select')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="text">Isian Teks</option>
                  <option value="select">Pilihan Dropdown</option>
                </select>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-900">
                  <input
                    type="checkbox"
                    checked={newQRequired}
                    onChange={(e) => setNewQRequired(e.target.checked)}
                    className="rounded border-slate-300 text-edua-navy"
                  />
                  <span>Wajib diisi</span>
                </label>
              </div>
              {newQType === 'select' && (
                <input
                  value={newQOptions}
                  onChange={(e) => setNewQOptions(e.target.value)}
                  placeholder="Pilihan dipisah koma (mis. Pagi, Siang, Sore, Malam)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
                />
              )}
              <button
                type="button"
                onClick={handleAddCustomField}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 font-bold text-white hover:bg-slate-800 dark:bg-edua-navy"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Pertanyaan
              </button>
            </div>

            {(config.customFields || []).length > 0 && (
              <div className="mt-3 space-y-2">
                {config.customFields.map((cf) => (
                  <div
                    key={cf.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"
                  >
                    <div>
                      <div className="font-bold">
                        {cf.label} {cf.required && <span className="text-edua-red">*</span>}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {cf.type === 'select'
                          ? `Dropdown: ${(cf.options || []).join(', ')}`
                          : 'Isian Teks'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomField(cf.id)}
                      className="rounded-lg p-1 text-edua-red hover:bg-edua-red-soft"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live Mobile Preview */}
        <div className="flex justify-center lg:sticky lg:top-20 lg:self-start">
          <div className="w-full max-w-xs rounded-[2rem] border-8 border-slate-900 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 text-center">
              <img
                src="/logo-edua.png"
                alt="EduA"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="mx-auto mb-2 h-11 w-11 rounded-xl object-cover"
              />
              <div className="text-sm font-extrabold text-edua-navy dark:text-white">
                {config.title || 'Daftar Program Belajar EduA'}
              </div>
              <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
                {config.subtitle || 'Preview Tampilan Ponsel'}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                Nama Lengkap *
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                +62 No. WhatsApp *
              </div>
              {config.showEmail && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Email {config.requireEmail ? '*' : '(Opsional)'}
                </div>
              )}
              {config.showCabang && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Cabang ▾
                </div>
              )}
              {config.showProgram && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Program Belajar ▾
                </div>
              )}
              {config.showPaket && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Paket Belajar ▾
                </div>
              )}
              {config.showJenjang && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Jenjang Belajar ▾
                </div>
              )}
              {config.showNamaOrtu && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Nama Orang Tua {config.requireNamaOrtu ? '*' : '(Opsional)'}
                </div>
              )}
              {config.showMinatMapel && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Minat Mata Pelajaran
                </div>
              )}
              {config.showSumber && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Tahu EduA dari mana? ▾
                </div>
              )}
              {(config.customFields || []).map((cf) => (
                <div
                  key={cf.id}
                  className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-slate-500 dark:border-blue-900/40 dark:bg-slate-800"
                >
                  {cf.label} {cf.required ? '*' : ''} {cf.type === 'select' ? '▾' : ''}
                </div>
              ))}
              {config.showCatatan && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                  Catatan / Pertanyaan
                </div>
              )}
              <div className="rounded-lg bg-edua-navy py-2 text-center font-bold text-white">
                {config.submitLabel || 'Kirim Pendaftaran'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
