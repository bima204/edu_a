import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Users,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import { api } from '@/services/api';
import {
  downloadExcelFile,
  normalizePhone,
  parseExcelFile,
  type ValidatedImportRow,
} from '@/lib/excelPeople';

interface Siswa {
  id: number;
  nis: string;
  nama_lengkap: string;
  telepon: string | null;
  telepon_wali: string | null;
  email: string | null;
  asal_sekolah: string | null;
  jenjang_kelas: string | null;
  kode_akses_wali: string | null;
  status: 'aktif' | 'cuti' | 'alumni' | 'nonaktif';
  cohort_type: 'LEGACY' | 'NEW';
  billing_reminder_type: 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL';
  report_frequency: 'MINGGUAN' | 'PER_SEMESTER';
  tipe_kelas_utama: 'REGULER' | 'PRIVATE';
  kuota_sesi_bulanan: number;
}

interface ImportStudentShape {
  nama_lengkap: string;
  nis: string;
  telepon: string;
  telepon_wali: string;
  email: string;
  asal_sekolah: string;
  jenjang_kelas: string;
  cohort_type: 'LEGACY' | 'NEW';
  tipe_kelas_utama: 'REGULER' | 'PRIVATE';
  kuota_sesi_bulanan: number;
  billing_reminder_type: 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL';
  report_frequency: 'MINGGUAN' | 'PER_SEMESTER';
}

const STATUS_BADGE: Record<Siswa['status'], string> = {
  aktif: 'bg-emerald-50 text-emerald-700',
  cuti: 'bg-amber-50 text-amber-800',
  alumni: 'bg-edua-navy-soft text-edua-navy',
  nonaktif: 'bg-slate-100 text-slate-500',
};

export function StudentsPage() {
  const [rows, setRows] = useState<Siswa[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cohortFilter, setCohortFilter] = useState<'' | 'LEGACY' | 'NEW'>('');
  const [form, setForm] = useState({
    nama_lengkap: '',
    nis: '',
    telepon: '',
    telepon_wali: '',
    asal_sekolah: '',
    jenjang_kelas: '',
    cohort_type: 'NEW' as 'LEGACY' | 'NEW',
    tipe_kelas_utama: 'REGULER' as 'REGULER' | 'PRIVATE',
    kuota_sesi_bulanan: '8',
    billing_reminder_type: 'AWAL_BULAN' as 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL',
    report_frequency: 'MINGGUAN' as 'MINGGUAN' | 'PER_SEMESTER',
  });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<ValidatedImportRow<ImportStudentShape>[] | null>(null);
  const [importing, setImporting] = useState(false);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async (search = q, st = statusFilter, coh = cohortFilter) => {
    try {
      const res = await api.get('/siswa', { params: { q: search, status: st, cohort: coh } });
      setRows(res.data.siswa || []);
    } catch {
      notify('err', 'Gagal memuat data siswa.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/siswa', {
        ...form,
        kuota_sesi_bulanan: Number(form.kuota_sesi_bulanan || 8),
      });
      notify('ok', res.data.message);
      setForm({
        nama_lengkap: '',
        nis: '',
        telepon: '',
        telepon_wali: '',
        asal_sekolah: '',
        jenjang_kelas: '',
        cohort_type: 'NEW',
        tipe_kelas_utama: 'REGULER',
        kuota_sesi_bulanan: '8',
        billing_reminder_type: 'AWAL_BULAN',
        report_frequency: 'MINGGUAN',
      });
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal menambah siswa.'
      );
    }
  };

  const handleStatus = async (id: number, status: Siswa['status']) => {
    try {
      await api.patch(`/siswa/${id}/status`, { status });
      notify('ok', 'Status siswa diperbarui.');
      load();
    } catch {
      notify('err', 'Gagal mengubah status.');
    }
  };

  const handlePrefChange = async (id: number, patch: Partial<Siswa>) => {
    try {
      await api.patch(`/siswa/${id}/prefs`, patch);
      notify('ok', 'Preferensi siswa disimpan.');
      load();
    } catch {
      notify('err', 'Gagal memperbarui preferensi siswa.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await api.delete(`/siswa/${id}`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal menghapus siswa.'
      );
    }
  };

  const handleDownloadTemplate = () => {
    downloadExcelFile(
      [
        {
          nama_lengkap: 'Contoh Siswa Lama',
          nis: 'LEG-001',
          telepon_wali: '081234567890',
          telepon: '085700010001',
          email: '',
          asal_sekolah: 'SMPN 1 Bandung',
          jenjang_kelas: 'SMP Kelas 8',
          cohort_type: 'LEGACY',
          tipe_kelas_utama: 'REGULER',
          kuota_sesi_bulanan: 8,
          billing_reminder_type: 'AWAL_BULAN',
          report_frequency: 'MINGGUAN',
        },
      ],
      'Template_Siswa',
      'template_import_siswa_edua.xlsx'
    );
  };

  const handleExportExcel = () => {
    if (rows.length === 0) {
      notify('err', 'Tidak ada data siswa untuk diexport.');
      return;
    }
    const exportRows = rows.map((s) => ({
      NIS: s.nis,
      'Nama Lengkap': s.nama_lengkap,
      'Cohort (Lama/Baru)': s.cohort_type === 'LEGACY' ? 'LEGACY' : 'NEW',
      'Tipe Kelas': s.tipe_kelas_utama || 'REGULER',
      'Kuota Sesi/Bulan': s.kuota_sesi_bulanan || 8,
      'Jenjang/Kelas': s.jenjang_kelas || '',
      'Asal Sekolah': s.asal_sekolah || '',
      'No. WA Wali': s.telepon_wali || '',
      'No. HP Siswa': s.telepon || '',
      Email: s.email || '',
      'Pengingat Tagihan': s.billing_reminder_type || 'AWAL_BULAN',
      'Frekuensi Laporan': s.report_frequency || 'MINGGUAN',
      Status: s.status,
    }));
    downloadExcelFile(exportRows, 'Data_Siswa', `backup_siswa_edua_${cohortFilter || 'SEMUA'}.xlsx`);
    notify('ok', `${rows.length} data siswa berhasil diexport ke Excel.`);
  };

  const handleSelectImportFile = async (file?: File) => {
    if (!file) return;
    try {
      const rawRows = await parseExcelFile(file);
      if (rawRows.length === 0) {
        notify('err', 'File Excel kosong atau tidak terbaca.');
        return;
      }

      const existingKeys = new Set(
        rows.map(
          (r) =>
            `${r.nama_lengkap.trim().toLowerCase()}|${normalizePhone(r.telepon_wali || r.telepon)}`
        )
      );
      const seenInFile = new Set<string>();

      const validated: ValidatedImportRow<ImportStudentShape>[] = rawRows.map((raw, idx) => {
        const nama = String(raw.nama_lengkap ?? raw['Nama Lengkap'] ?? '').trim();
        const telWali = String(raw.telepon_wali ?? raw['No. WA Wali'] ?? '').trim();
        const telSiswa = String(raw.telepon ?? raw['No. HP Siswa'] ?? '').trim();
        const phoneKey = normalizePhone(telWali || telSiswa);

        const errors: string[] = [];
        if (!nama) errors.push('Nama kosong');
        if (!phoneKey) errors.push('No. HP Ortu/Siswa kosong');

        const key = `${nama.toLowerCase()}|${phoneKey}`;
        const isDuplicate = Boolean(nama && phoneKey && (existingKeys.has(key) || seenInFile.has(key)));
        if (isDuplicate) errors.push('Duplikat (Nama + No. HP)');
        if (nama && phoneKey) seenInFile.add(key);

        const cohortRaw = String(raw.cohort_type ?? raw['Cohort (Lama/Baru)'] ?? 'LEGACY')
          .trim()
          .toUpperCase();
        const cohort: 'LEGACY' | 'NEW' = cohortRaw === 'NEW' ? 'NEW' : 'LEGACY';

        const tipeRaw = String(raw.tipe_kelas_utama ?? raw['Tipe Kelas'] ?? 'REGULER')
          .trim()
          .toUpperCase();
        const tipe: 'REGULER' | 'PRIVATE' = tipeRaw === 'PRIVATE' ? 'PRIVATE' : 'REGULER';

        const remRaw = String(raw.billing_reminder_type ?? raw['Pengingat Tagihan'] ?? 'AWAL_BULAN')
          .trim()
          .toUpperCase();
        const rem: 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL' =
          remRaw === 'AKHIR_BULAN' ? 'AKHIR_BULAN' : remRaw === 'MANUAL' ? 'MANUAL' : 'AWAL_BULAN';

        const repRaw = String(raw.report_frequency ?? raw['Frekuensi Laporan'] ?? 'MINGGUAN')
          .trim()
          .toUpperCase();
        const rep: 'MINGGUAN' | 'PER_SEMESTER' = repRaw === 'PER_SEMESTER' ? 'PER_SEMESTER' : 'MINGGUAN';

        return {
          rowNumber: idx + 2,
          data: {
            nama_lengkap: nama,
            nis: String(raw.nis ?? raw.NIS ?? '').trim(),
            telepon: telSiswa,
            telepon_wali: telWali,
            email: String(raw.email ?? raw.Email ?? '').trim(),
            asal_sekolah: String(raw.asal_sekolah ?? raw['Asal Sekolah'] ?? '').trim(),
            jenjang_kelas: String(raw.jenjang_kelas ?? raw['Jenjang/Kelas'] ?? '').trim(),
            cohort_type: cohort,
            tipe_kelas_utama: tipe,
            kuota_sesi_bulanan: Math.max(1, Number(raw.kuota_sesi_bulanan ?? raw['Kuota Sesi/Bulan'] ?? 8)),
            billing_reminder_type: rem,
            report_frequency: rep,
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
    if (validRows.length === 0) {
      notify('err', 'Tidak ada baris valid untuk disimpan.');
      return;
    }
    setImporting(true);
    try {
      const res = await api.post('/siswa/import', { rows: validRows });
      notify('ok', res.data.message);
      setImportPreview(null);
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal mengimport data siswa.'
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Users className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Direktori Siswa (Lama &amp; Baru)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Kelola siswa Legacy &amp; pendaftar Baru, Import/Export Excel, dan preferensi penagihan &amp; laporan orang tua.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            Template Excel
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-edua-navy/25 bg-edua-navy-soft px-3 py-2 text-xs font-bold text-edua-navy hover:bg-edua-navy hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Excel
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export Excel
          </button>
        </div>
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

      {/* Cohort Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: '' as const, label: 'Semua Siswa' },
          { key: 'LEGACY' as const, label: 'Siswa Lama (Legacy)' },
          { key: 'NEW' as const, label: 'Siswa Baru (Website)' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setCohortFilter(tab.key);
              load(q, statusFilter, tab.key);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              cohortFilter === tab.key
                ? 'bg-edua-navy text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <span className="ml-auto rounded-full bg-edua-navy-soft px-3 py-1 text-xs font-bold text-edua-navy">
          Total tampil: {rows.length} siswa
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-sm font-bold">Tambah Siswa Manual</h2>
          <input
            required
            placeholder="Nama lengkap siswa *"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="NIS (otomatis jika kosong)"
              value={form.nis}
              onChange={(e) => setForm({ ...form, nis: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={form.cohort_type}
              onChange={(e) => setForm({ ...form, cohort_type: e.target.value as 'LEGACY' | 'NEW' })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="NEW">Siswa Baru (Tarif Baru)</option>
              <option value="LEGACY">Siswa Lama (Legacy)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="No. HP Siswa"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="No. WA Wali *"
              value={form.telepon_wali}
              onChange={(e) => setForm({ ...form, telepon_wali: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Asal Sekolah"
              value={form.asal_sekolah}
              onChange={(e) => setForm({ ...form, asal_sekolah: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Jenjang (mis. SMP 8)"
              value={form.jenjang_kelas}
              onChange={(e) => setForm({ ...form, jenjang_kelas: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.tipe_kelas_utama}
              onChange={(e) =>
                setForm({ ...form, tipe_kelas_utama: e.target.value as 'REGULER' | 'PRIVATE' })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="REGULER">Kelas Reguler</option>
              <option value="PRIVATE">Kelas Private</option>
            </select>
            <input
              type="number"
              min={1}
              placeholder="Kuota Sesi/Bln"
              value={form.kuota_sesi_bulanan}
              onChange={(e) => setForm({ ...form, kuota_sesi_bulanan: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.billing_reminder_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  billing_reminder_type: e.target.value as 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL',
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="AWAL_BULAN">Tagih Awal Bulan</option>
              <option value="AKHIR_BULAN">Tagih Akhir Bulan</option>
              <option value="MANUAL">Tagih Manual</option>
            </select>
            <select
              value={form.report_frequency}
              onChange={(e) =>
                setForm({ ...form, report_frequency: e.target.value as 'MINGGUAN' | 'PER_SEMESTER' })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="MINGGUAN">Lapor Mingguan</option>
              <option value="PER_SEMESTER">Lapor Per Semester</option>
            </select>
          </div>
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Siswa
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Cari nama, NIS, sekolah..."
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  load(e.target.value, statusFilter, cohortFilter);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                load(q, e.target.value, cohortFilter);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="cuti">Cuti</option>
              <option value="alumni">Alumni</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Siswa &amp; Cohort</th>
                  <th className="px-4 py-3">Kontak / Kelas</th>
                  <th className="px-4 py-3">Preferensi Ortu</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada data siswa. Gunakan Import Excel atau tambah manual.
                    </td>
                  </tr>
                ) : (
                  rows.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{s.nama_lengkap}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              s.cohort_type === 'LEGACY'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {s.cohort_type === 'LEGACY' ? 'LAMA' : 'BARU'}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {s.nis} {s.jenjang_kelas ? `• ${s.jenjang_kelas}` : ''} • Wali: {s.kode_akses_wali || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <div>{s.telepon_wali || s.telepon || '-'}</div>
                        <div className="text-[11px] font-semibold text-slate-600">
                          {s.tipe_kelas_utama || 'REGULER'} ({s.kuota_sesi_bulanan || 8}x/bln)
                        </div>
                      </td>
                      <td className="px-4 py-3 space-y-1">
                        <select
                          value={s.billing_reminder_type || 'AWAL_BULAN'}
                          onChange={(e) =>
                            handlePrefChange(s.id, {
                              billing_reminder_type: e.target.value as Siswa['billing_reminder_type'],
                            })
                          }
                          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="AWAL_BULAN">Bayar: Awal Bulan</option>
                          <option value="AKHIR_BULAN">Bayar: Akhir Bulan</option>
                          <option value="MANUAL">Bayar: Manual</option>
                        </select>
                        <select
                          value={s.report_frequency || 'MINGGUAN'}
                          onChange={(e) =>
                            handlePrefChange(s.id, {
                              report_frequency: e.target.value as Siswa['report_frequency'],
                            })
                          }
                          className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="MINGGUAN">Laporan: Mingguan</option>
                          <option value="PER_SEMESTER">Laporan: Semester</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={s.status}
                          onChange={(e) => handleStatus(s.id, e.target.value as Siswa['status'])}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold outline-none ${STATUS_BADGE[s.status]}`}
                        >
                          <option value="aktif">Aktif</option>
                          <option value="cuti">Cuti</option>
                          <option value="alumni">Alumni</option>
                          <option value="nonaktif">Nonaktif</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Preview Validasi Import Excel */}
      {importPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-extrabold">Preview &amp; Validasi Import Excel Siswa</h3>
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
                    <th className="px-3 py-2">No. HP Wali</th>
                    <th className="px-3 py-2">Cohort</th>
                    <th className="px-3 py-2">Status Validasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {importPreview.map((r) => (
                    <tr key={r.rowNumber} className={r.isValid ? '' : 'bg-red-50/70 dark:bg-red-950/30'}>
                      <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                      <td className="px-3 py-2 font-semibold">{r.data.nama_lengkap || <span className="text-red-600">(Kosong)</span>}</td>
                      <td className="px-3 py-2 font-mono">{r.data.telepon_wali || r.data.telepon || <span className="text-red-600">(Kosong)</span>}</td>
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
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold"
              >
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
