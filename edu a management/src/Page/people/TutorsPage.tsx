import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  X,
  Pencil,
  Download,
  Upload,
  FileSpreadsheet,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api } from '@/services/api';
import { RupiahInput } from '@/components/RupiahInput';
import { formatRupiah } from '@/lib/format';
import {
  downloadExcelFile,
  normalizePhone,
  parseExcelFile,
  type ValidatedImportRow,
} from '@/lib/excelPeople';

interface Tutor {
  id: number;
  pengguna_id: number | null;
  nip: string;
  nama_lengkap: string;
  telepon: string | null;
  email: string | null;
  status_kepegawaian: 'tetap' | 'kontrak' | 'tidak_tetap';
  tarif_per_sesi: number;
  cohort_type: 'LEGACY' | 'NEW';
  status_aktif: number;
}

interface ImportTutorShape {
  nama_lengkap: string;
  nip: string;
  telepon: string;
  email: string;
  status_kepegawaian: 'tetap' | 'kontrak' | 'tidak_tetap';
  tarif_per_sesi: number;
  cohort_type: 'LEGACY' | 'NEW';
}

const EMP_LABEL: Record<Tutor['status_kepegawaian'], string> = {
  tetap: 'Tetap',
  kontrak: 'Kontrak',
  tidak_tetap: 'Tidak Tetap',
};

export function TutorsPage() {
  const [rows, setRows] = useState<Tutor[]>([]);
  const [q, setQ] = useState('');
  const [cohortFilter, setCohortFilter] = useState<'' | 'LEGACY' | 'NEW'>('');
  const [form, setForm] = useState({
    nama_lengkap: '',
    nip: '',
    telepon: '',
    email: '',
    status_kepegawaian: 'tidak_tetap',
    tarif_per_sesi: '75000',
    cohort_type: 'NEW' as 'LEGACY' | 'NEW',
    kata_sandi: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<ValidatedImportRow<ImportTutorShape>[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [accountModalTutor, setAccountModalTutor] = useState<Tutor | null>(null);
  const [accountUsername, setAccountUsername] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [showAccountPass, setShowAccountPass] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);

  const [editTarifTutor, setEditTarifTutor] = useState<Tutor | null>(null);
  const [tarifValue, setTarifValue] = useState('');
  const [tarifStatus, setTarifStatus] = useState<Tutor['status_kepegawaian']>('tidak_tetap');
  const [applyToScheduled, setApplyToScheduled] = useState(true);
  const [savingTarif, setSavingTarif] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async (search = q, coh = cohortFilter) => {
    try {
      const res = await api.get('/tutor', { params: { q: search, cohort: coh } });
      setRows(res.data.tutor || []);
    } catch {
      notify('err', 'Gagal memuat data tutor.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/tutor', form);
      notify('ok', res.data.message);
      setForm({ nama_lengkap: '', nip: '', telepon: '', email: '', status_kepegawaian: 'tidak_tetap', tarif_per_sesi: '75000', cohort_type: 'NEW', kata_sandi: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah tutor.');
    }
  };

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!accountModalTutor) return;
    setSavingAccount(true);
    try {
      const res = await api.post(`/tutor/${accountModalTutor.id}/account`, {
        email: accountUsername.trim(),
        kata_sandi: accountPassword.trim() || undefined,
      });
      notify('ok', res.data.message);
      setAccountModalTutor(null);
      setAccountUsername('');
      setAccountPassword('');
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal mengatur akun tutor.'
      );
    } finally {
      setSavingAccount(false);
    }
  };

  const handleSaveTarif = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarifTutor) return;
    setSavingTarif(true);
    try {
      const res = await api.patch(`/tutor/${editTarifTutor.id}/tarif`, {
        tarif_per_sesi: Number(tarifValue),
        status_kepegawaian: tarifStatus,
        apply_to_scheduled: applyToScheduled,
      });
      notify('ok', res.data.message);
      setEditTarifTutor(null);
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal memperbarui tarif tutor.'
      );
    } finally {
      setSavingTarif(false);
    }
  };

  const handleDownloadTemplate = () => {
    downloadExcelFile(
      [
        {
          nama_lengkap: 'Contoh Tutor Lama',
          nip: 'TTR-LEG-01',
          telepon: '081234560099',
          email: 'tutor.lama@edua.id',
          status_kepegawaian: 'tetap',
          tarif_per_sesi: 80000,
          cohort_type: 'LEGACY',
        },
      ],
      'Template_Tutor',
      'template_import_tutor_edua.xlsx'
    );
  };

  const handleExportExcel = () => {
    if (rows.length === 0) {
      notify('err', 'Tidak ada data tutor untuk diexport.');
      return;
    }
    downloadExcelFile(
      rows.map((t) => ({
        NIP: t.nip,
        'Nama Lengkap': t.nama_lengkap,
        'Cohort (Lama/Baru)': t.cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW',
        'No. WhatsApp': t.telepon || '',
        Email: t.email || '',
        'Status Kerja': t.status_kepegawaian,
        'Tarif / Sesi': t.tarif_per_sesi,
        Aktif: t.status_aktif ? 'Ya' : 'Tidak',
      })),
      'Data_Tutor',
      `backup_tutor_edua_${cohortFilter || 'SEMUA'}.xlsx`
    );
    notify('ok', `${rows.length} data tutor diexport ke Excel.`);
  };

  const handleSelectImportFile = async (file?: File) => {
    if (!file) return;
    try {
      const rawRows = await parseExcelFile(file);
      if (rawRows.length === 0) {
        notify('err', 'File Excel kosong.');
        return;
      }

      const existingKeys = new Set(
        rows.map((t) => `${t.nama_lengkap.trim().toLowerCase()}|${normalizePhone(t.telepon)}`)
      );
      const existingNips = new Set(rows.map((t) => t.nip).filter(Boolean));
      const seenKeys = new Set<string>();

      const validated: ValidatedImportRow<ImportTutorShape>[] = rawRows.map((raw, idx) => {
        const nama = String(raw.nama_lengkap ?? raw['Nama Lengkap'] ?? '').trim();
        const tel = String(raw.telepon ?? raw['No. WhatsApp'] ?? '').trim();
        const nip = String(raw.nip ?? raw.NIP ?? '').trim();
        const phoneKey = normalizePhone(tel);

        const errors: string[] = [];
        if (!nama) errors.push('Nama kosong');
        if (!phoneKey) errors.push('No. HP kosong');

        const key = `${nama.toLowerCase()}|${phoneKey}`;
        const isDuplicate = Boolean(
          (nama && phoneKey && (existingKeys.has(key) || seenKeys.has(key))) ||
            (nip && existingNips.has(nip))
        );
        if (isDuplicate) errors.push('Duplikat (Nama + HP / NIP)');
        if (nama && phoneKey) seenKeys.add(key);

        const cohortRaw = String(raw.cohort_type ?? raw['Cohort (Lama/Baru)'] ?? 'LEGACY')
          .trim()
          .toUpperCase();
        const cohort: 'LEGACY' | 'NEW' = cohortRaw === 'NEW' ? 'NEW' : 'LEGACY';
        const statusRaw = String(raw.status_kepegawaian ?? raw['Status Kerja'] ?? 'tidak_tetap')
          .trim()
          .toLowerCase();
        const statusPeg: Tutor['status_kepegawaian'] =
          statusRaw === 'tetap' ? 'tetap' : statusRaw === 'kontrak' ? 'kontrak' : 'tidak_tetap';

        return {
          rowNumber: idx + 2,
          data: {
            nama_lengkap: nama,
            nip,
            telepon: tel,
            email: String(raw.email ?? raw.Email ?? '').trim(),
            status_kepegawaian: statusPeg,
            tarif_per_sesi: Math.max(0, Number(raw.tarif_per_sesi ?? raw['Tarif / Sesi'] ?? 0)),
            cohort_type: cohort,
          },
          errors,
          isDuplicate,
          isValid: errors.length === 0,
        };
      });

      setImportPreview(validated);
    } catch {
      notify('err', 'Gagal membaca file Excel.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!importPreview) return;
    const validRows = importPreview.filter((r) => r.isValid).map((r) => r.data);
    if (validRows.length === 0) return;
    setImporting(true);
    try {
      const res = await api.post('/tutor/import', { rows: validRows });
      notify('ok', res.data.message);
      setImportPreview(null);
      load();
    } catch {
      notify('err', 'Gagal import data tutor.');
    } finally {
      setImporting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.patch(`/tutor/${id}/toggle`);
      load();
    } catch {
      notify('err', 'Gagal mengubah status tutor.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await api.delete(`/tutor/${id}`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus tutor.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <UserCheck className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Direktori Tutor
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Status kepegawaian otomatis menentukan akun beban di akuntansi (Tetap vs Tidak Tetap).
          </p>
        </div>
        <span className="rounded-full bg-edua-navy-soft px-3 py-1 text-xs font-bold text-edua-navy">
          Total: {rows.length} tutor
        </span>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            toast.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-edua-red-soft text-edua-red'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Tambah Tutor Baru</h2>
          <input
            required
            placeholder="Nama lengkap tutor *"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            placeholder="NIP (kosongkan = otomatis)"
            value={form.nip}
            onChange={(e) => setForm({ ...form, nip: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="No. WhatsApp"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <select
            value={form.cohort_type}
            onChange={(e) => setForm({ ...form, cohort_type: e.target.value as 'LEGACY' | 'NEW' })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="NEW">Tutor Baru</option>
            <option value="LEGACY">Tutor Lama (Legacy)</option>
          </select>
          <select
            value={form.status_kepegawaian}
            onChange={(e) => setForm({ ...form, status_kepegawaian: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="tetap">Karyawan / Tutor Tetap</option>
            <option value="kontrak">Tutor Kontrak</option>
            <option value="tidak_tetap">Tutor Tidak Tetap / Freelance</option>
          </select>
          <RupiahInput
            required
            placeholder="Tarif per Sesi (Rp)"
            value={form.tarif_per_sesi}
            onValueChange={(v) => setForm({ ...form, tarif_per_sesi: v })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              minLength={6}
              placeholder="Kata Sandi Portal Tutor (opsional, min. 6)"
              value={form.kata_sandi}
              onChange={(e) => setForm({ ...form, kata_sandi: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-9 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Tutor
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: '' as const, label: 'Semua' },
                { key: 'LEGACY' as const, label: 'Tutor Lama' },
                { key: 'NEW' as const, label: 'Tutor Baru' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setCohortFilter(tab.key);
                    load(q, tab.key);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    cohortFilter === tab.key
                      ? 'bg-edua-navy text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                Template
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-xl border border-edua-navy/25 bg-edua-navy-soft px-2.5 py-1.5 text-[11px] font-bold text-edua-navy hover:bg-edua-navy hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleSelectImportFile(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Cari nama, NIP, email..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                load(e.target.value, cohortFilter);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Tutor</th>
                  <th className="px-4 py-3">Status Kerja</th>
                  <th className="px-4 py-3">Tarif / Sesi</th>
                  <th className="px-4 py-3">Aktif</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada data tutor. Tambahkan minimal 2 tutor untuk mencoba alur Substitute Tutor!
                    </td>
                  </tr>
                ) : (
                  rows.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold">{t.nama_lengkap}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              t.cohort_type === 'LEGACY'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {t.cohort_type === 'LEGACY' ? 'LAMA' : 'BARU'}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {t.nip} {t.telepon ? `• ${t.telepon}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="rounded-md bg-edua-navy-soft px-2 py-0.5 font-semibold text-edua-navy">
                          {EMP_LABEL[t.status_kepegawaian]}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums">
                        {formatRupiah(t.tarif_per_sesi)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggle(t.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            t.status_aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {t.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditTarifTutor(t);
                              setTarifValue(String(t.tarif_per_sesi));
                              setTarifStatus(t.status_kepegawaian);
                              setApplyToScheduled(true);
                            }}
                            title="Ubah Tarif / Gaji per Sesi"
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Ubah Gaji</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountModalTutor(t);
                              setAccountUsername(t.email || `${t.nip.toLowerCase()}@edua.local`);
                              setAccountPassword('');
                              setShowAccountPass(false);
                            }}
                            title="Kelola Akun (Username & Kata Sandi)"
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Edit Akun</span>
                          </button>
                          <button onClick={() => handleDelete(t.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {accountModalTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveAccount}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Kelola Akun Portal Tutor</h3>
              <button
                type="button"
                onClick={() => setAccountModalTutor(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">
              <div className="font-bold">{accountModalTutor.nama_lengkap}</div>
              <div className="mt-0.5 text-slate-500">NIP: {accountModalTutor.nip}</div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Username / Email Login *
              </label>
              <input
                type="text"
                required
                value={accountUsername}
                onChange={(e) => setAccountUsername(e.target.value)}
                placeholder="email@edua.id atau username"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Kata Sandi Baru (kosongkan jika tidak diubah)
              </label>
              <div className="relative">
                <input
                  type={showAccountPass ? 'text' : 'password'}
                  minLength={6}
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-9 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="button"
                  onClick={() => setShowAccountPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showAccountPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={savingAccount}
              className="w-full rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-60"
            >
              {savingAccount ? 'Menyimpan...' : 'Simpan Perubahan Akun'}
            </button>
          </form>
        </div>
      )}

      {editTarifTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveTarif}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Ubah Besaran Gaji / Tarif Tutor</h3>
              <button
                type="button"
                onClick={() => setEditTarifTutor(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">
              <div className="font-bold">{editTarifTutor.nama_lengkap}</div>
              <div className="mt-0.5 text-slate-500">
                Tarif saat ini: <strong>{formatRupiah(editTarifTutor.tarif_per_sesi)} / sesi</strong>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Tarif Baru per Sesi (Rp)
              </label>
              <RupiahInput
                required
                value={tarifValue}
                onValueChange={setTarifValue}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Status Kepegawaian
              </label>
              <select
                value={tarifStatus}
                onChange={(e) => setTarifStatus(e.target.value as Tutor['status_kepegawaian'])}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="tetap">Karyawan / Tutor Tetap</option>
                <option value="kontrak">Tutor Kontrak</option>
                <option value="tidak_tetap">Tutor Tidak Tetap / Freelance</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={applyToScheduled}
                onChange={(e) => setApplyToScheduled(e.target.checked)}
                className="rounded border-slate-300 text-edua-navy focus:ring-edua-navy"
              />
              <span>Terapkan juga ke jadwal kelas mendatang (terjadwal)</span>
            </label>
            <button
              type="submit"
              disabled={savingTarif}
              className="w-full rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-60"
            >
              {savingTarif ? 'Menyimpan...' : 'Simpan Besaran Gaji'}
            </button>
          </form>
        </div>
      )}

      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-extrabold">Preview &amp; Validasi Import Excel Tutor</h3>
                <p className="text-xs text-slate-500">
                  Valid: <strong className="text-emerald-600">{importPreview.filter((r) => r.isValid).length}</strong> ·
                  Dilewati (kosong/duplikat):{' '}
                  <strong className="text-edua-red">{importPreview.filter((r) => !r.isValid).length}</strong>
                </p>
              </div>
              <button onClick={() => setImportPreview(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2">Baris</th>
                    <th className="px-3 py-2">Nama</th>
                    <th className="px-3 py-2">No. HP</th>
                    <th className="px-3 py-2">Cohort</th>
                    <th className="px-3 py-2">Status Validasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {importPreview.map((r) => (
                    <tr key={r.rowNumber} className={r.isValid ? '' : 'bg-red-50/70 dark:bg-red-950/30'}>
                      <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                      <td className="px-3 py-2 font-semibold">{r.data.nama_lengkap || <span className="text-red-600">(Kosong)</span>}</td>
                      <td className="px-3 py-2 font-mono">{r.data.telepon || <span className="text-red-600">(Kosong)</span>}</td>
                      <td className="px-3 py-2">{r.data.cohort_type}</td>
                      <td className="px-3 py-2">
                        {r.isValid ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-700">Siap Import</span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-700">{r.errors.join(', ')}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button type="button" onClick={() => setImportPreview(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold">
                Batal
              </button>
              <button
                type="button"
                disabled={importing || importPreview.filter((r) => r.isValid).length === 0}
                onClick={handleConfirmImport}
                className="rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-50"
              >
                {importing ? 'Mengimport...' : `Import ${importPreview.filter((r) => r.isValid).length} Baris Valid`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
