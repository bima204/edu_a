import { useEffect, useState, type FormEvent } from 'react';
import {
  GraduationCap, BookOpen, Layers, Plus, Trash2, CheckCircle2, AlertCircle, Scale, Pencil, X,
} from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface TahunAjaran { id: number; label: string; tanggal_mulai: string; tanggal_selesai: string; status_aktif: number; }
interface Mapel { id: number; kode: string; nama: string; status_aktif: number; }
interface Program { id: number; nama: string; honor_default_tutor: number; deskripsi: string | null; status_aktif: number; }
interface Akun { id: number; kode_akun: string; nama_akun: string; tipe_akun: string; saldo_normal: string; is_header: number; }

type Tab = 'tahun' | 'mapel' | 'program' | 'coa';

export function AcademicMasterPage() {
  const [tab, setTab] = useState<Tab>('tahun');
  const [tahun, setTahun] = useState<TahunAjaran[]>([]);
  const [mapel, setMapel] = useState<Mapel[]>([]);
  const [program, setProgram] = useState<Program[]>([]);
  const [coa, setCoa] = useState<Akun[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Forms
  const [taForm, setTaForm] = useState({ label: '', tanggal_mulai: '2027-07-01', tanggal_selesai: '2028-06-30', status_aktif: false });
  const [mapelForm, setMapelForm] = useState({ kode: '', nama: '' });
  const [progForm, setProgForm] = useState({ nama: '', honor_default_tutor: '75000', deskripsi: '' });
  const [editingCoaId, setEditingCoaId] = useState<number | null>(null);
  const [coaForm, setCoaForm] = useState({
    kode_akun: '',
    nama_akun: '',
    tipe_akun: 'beban',
    saldo_normal: 'debet',
    is_header: false,
  });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = async () => {
    try {
      const res = await api.get('/master/overview');
      setTahun(res.data.tahunAjaran || []);
      setMapel(res.data.mataPelajaran || []);
      setProgram(res.data.programBelajar || []);
      setCoa(res.data.baganAkun || []);
    } catch {
      notify('err', 'Gagal memuat data master.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addTahun = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/master/tahun-ajaran', taForm);
      notify('ok', res.data.message);
      setTaForm({ label: '', tanggal_mulai: '2027-07-01', tanggal_selesai: '2028-06-30', status_aktif: false });
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah tahun ajaran.');
    }
  };

  const activateTahun = async (id: number) => {
    try {
      const res = await api.patch(`/master/tahun-ajaran/${id}/activate`);
      notify('ok', res.data.message);
      loadData();
    } catch {
      notify('err', 'Gagal mengaktifkan tahun ajaran.');
    }
  };

  const removeTahun = async (id: number) => {
    try {
      const res = await api.delete(`/master/tahun-ajaran/${id}`);
      notify('ok', res.data.message);
      loadData();
    } catch {
      notify('err', 'Gagal menghapus tahun ajaran.');
    }
  };

  const addMapel = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/master/mata-pelajaran', mapelForm);
      notify('ok', res.data.message);
      setMapelForm({ kode: '', nama: '' });
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah mata pelajaran.');
    }
  };

  const removeMapel = async (id: number) => {
    try {
      const res = await api.delete(`/master/mata-pelajaran/${id}`);
      notify('ok', res.data.message);
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus mapel.');
    }
  };

  const addProgram = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/master/program-belajar', progForm);
      notify('ok', res.data.message);
      setProgForm({ nama: '', honor_default_tutor: '75000', deskripsi: '' });
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah program.');
    }
  };

  const removeProgram = async (id: number) => {
    try {
      const res = await api.delete(`/master/program-belajar/${id}`);
      notify('ok', res.data.message);
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus program.');
    }
  };

  const resetCoaForm = () => {
    setEditingCoaId(null);
    setCoaForm({
      kode_akun: '',
      nama_akun: '',
      tipe_akun: 'beban',
      saldo_normal: 'debet',
      is_header: false,
    });
  };

  const saveCoa = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = editingCoaId
        ? await api.put(`/master/coa/${editingCoaId}`, coaForm)
        : await api.post('/master/coa', coaForm);
      notify('ok', res.data.message);
      resetCoaForm();
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menyimpan akun CoA.');
    }
  };

  const removeCoa = async (id: number) => {
    try {
      const res = await api.delete(`/master/coa/${id}`);
      notify('ok', res.data.message);
      if (editingCoaId === id) resetCoaForm();
      loadData();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus akun CoA.');
    }
  };

  const tabs: Array<{ id: Tab; label: string; icon: typeof GraduationCap }> = [
    { id: 'tahun', label: 'Tahun Ajaran', icon: GraduationCap },
    { id: 'mapel', label: 'Mata Pelajaran', icon: BookOpen },
    { id: 'program', label: 'Program Belajar', icon: Layers },
    { id: 'coa', label: 'Bagan Akun (CoA)', icon: Scale },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Master Akademik & Referensi</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola tahun ajaran, mata pelajaran, program belajar, dan bagan akun (CoA).
        </p>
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-edua-navy text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-edua-navy-soft hover:text-edua-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAHUN AJARAN */}
      {tab === 'tahun' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={addTahun} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Tahun Ajaran</h2>
            <input
              required
              placeholder="Contoh: 2027/2028"
              value={taForm.label}
              onChange={(e) => setTaForm({ ...taForm, label: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={taForm.tanggal_mulai}
                onChange={(e) => setTaForm({ ...taForm, tanggal_mulai: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="date"
                required
                value={taForm.tanggal_selesai}
                onChange={(e) => setTaForm({ ...taForm, tanggal_selesai: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={taForm.status_aktif}
                onChange={(e) => setTaForm({ ...taForm, status_aktif: e.target.checked })}
              />
              Jadikan tahun ajaran aktif
            </label>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tahun.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-semibold">{row.label}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {formatDateID(row.tanggal_mulai)} – {formatDateID(row.tanggal_selesai)}
                    </td>
                    <td className="px-4 py-3">
                      {row.status_aktif ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">Aktif</span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800">Nonaktif</span>
                      )}
                    </td>
                    <td className="space-x-2 px-4 py-3 text-right">
                      {!row.status_aktif && (
                        <button onClick={() => activateTahun(row.id)} className="rounded-lg bg-edua-navy-soft px-2.5 py-1 text-xs font-semibold text-edua-navy hover:bg-edua-navy hover:text-white">
                          Aktifkan
                        </button>
                      )}
                      <button onClick={() => removeTahun(row.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MATA PELAJARAN */}
      {tab === 'mapel' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={addMapel} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Mata Pelajaran</h2>
            <input
              required
              placeholder="Kode (mis. FIS)"
              value={mapelForm.kode}
              onChange={(e) => setMapelForm({ ...mapelForm, kode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              required
              placeholder="Nama Mata Pelajaran"
              value={mapelForm.nama}
              onChange={(e) => setMapelForm({ ...mapelForm, nama: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Mata Pelajaran</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {mapel.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">{row.kode}</td>
                    <td className="px-4 py-3 font-medium">{row.nama}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => removeMapel(row.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROGRAM BELAJAR */}
      {tab === 'program' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={addProgram} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Program Belajar</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nama Program Belajar *
              </label>
              <input
                required
                placeholder="mis. Program SD / Intensif UTBK"
                value={progForm.nama}
                onChange={(e) => setProgForm({ ...progForm, nama: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Honor Default Tutor per Sesi (Rp) *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                  Rp
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="75000"
                  value={progForm.honor_default_tutor}
                  onChange={(e) => setProgForm({ ...progForm, honor_default_tutor: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Nominal: <strong className="text-edua-navy dark:text-blue-300">{formatRupiah(Number(progForm.honor_default_tutor || 0))} / sesi</strong>. Ini standar honor tutor tiap 1x mengajar (harga paket siswa diatur di menu <strong>Paket &amp; Kuota</strong>).
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Deskripsi Singkat (Opsional)
              </label>
              <textarea
                placeholder="Deskripsi singkat (opsional)"
                value={progForm.deskripsi}
                onChange={(e) => setProgForm({ ...progForm, deskripsi: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                rows={2}
              />
            </div>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Honor Default Tutor</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {program.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{row.nama}</div>
                      {row.deskripsi && <div className="text-xs text-slate-400">{row.deskripsi}</div>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-edua-navy dark:text-blue-300">
                      {formatRupiah(row.honor_default_tutor)}/sesi
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => removeProgram(row.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BAGAN AKUN (CoA) */}
      {tab === 'coa' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={saveCoa} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">
                {editingCoaId ? 'Edit Akun CoA' : 'Tambah Akun CoA'}
              </h2>
              {editingCoaId && (
                <button
                  type="button"
                  onClick={resetCoaForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" /> Batal
                </button>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Kode Akun *
              </label>
              <input
                required
                placeholder="mis. 5-10205"
                value={coaForm.kode_akun}
                onChange={(e) => setCoaForm({ ...coaForm, kode_akun: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nama Akun *
              </label>
              <input
                required
                placeholder="mis. Beban Internet & WiFi"
                value={coaForm.nama_akun}
                onChange={(e) => setCoaForm({ ...coaForm, nama_akun: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Tipe Akun
                </label>
                <select
                  value={coaForm.tipe_akun}
                  onChange={(e) => {
                    const nextTipe = e.target.value;
                    const defaultSaldo = ['aset', 'beban'].includes(nextTipe) ? 'debet' : 'kredit';
                    setCoaForm({ ...coaForm, tipe_akun: nextTipe, saldo_normal: defaultSaldo });
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="aset">Aset</option>
                  <option value="kewajiban">Kewajiban</option>
                  <option value="modal">Modal</option>
                  <option value="pendapatan">Pendapatan</option>
                  <option value="beban">Beban</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Saldo Normal
                </label>
                <select
                  value={coaForm.saldo_normal}
                  onChange={(e) => setCoaForm({ ...coaForm, saldo_normal: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="debet">Debet</option>
                  <option value="kredit">Kredit</option>
                </select>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={coaForm.is_header}
                onChange={(e) => setCoaForm({ ...coaForm, is_header: e.target.checked })}
                className="rounded border-slate-300 text-edua-navy focus:ring-edua-navy"
              />
              <span>Akun Header / Induk (tidak untuk transaksi)</span>
            </label>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> {editingCoaId ? 'Simpan Perubahan' : 'Simpan Akun CoA'}
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Kode Akun</th>
                  <th className="px-4 py-3">Nama Akun</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Saldo Normal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {coa.map((row) => (
                  <tr key={row.id} className={row.is_header ? 'bg-slate-50/80 font-bold dark:bg-slate-800/40' : ''}>
                    <td className="px-4 py-2.5 font-mono text-xs">{row.kode_akun}</td>
                    <td className={`px-4 py-2.5 ${row.is_header ? '' : 'pl-8'}`}>{row.nama_akun}</td>
                    <td className="px-4 py-2.5 text-xs uppercase text-slate-500">{row.tipe_akun}</td>
                    <td className="px-4 py-2.5 text-xs uppercase">{row.saldo_normal}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCoaId(row.id);
                            setCoaForm({
                              kode_akun: row.kode_akun,
                              nama_akun: row.nama_akun,
                              tipe_akun: row.tipe_akun,
                              saldo_normal: row.saldo_normal,
                              is_header: Boolean(row.is_header),
                            });
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Edit Akun CoA"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCoa(row.id)}
                          className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft"
                          title="Hapus Akun CoA"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
