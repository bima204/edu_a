import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Package, Plus, CheckCircle2, AlertCircle, UserPlus, Search } from 'lucide-react';
import { api } from '@/services/api';
import { RupiahInput } from '@/components/RupiahInput';
import { PaginationBar } from '@/components/PaginationBar';
import { formatDateID, formatRupiah } from '@/lib/format';

interface Paket { id: number; nama: string; nama_program: string; nama_mapel: string | null; tipe_tagihan: string; jumlah_sesi: number; masa_berlaku_hari: number; harga: number; }
interface Enrollment { id: number; nama_siswa: string; nis: string; nama_paket: string; total_sesi: number; sisa_sesi: number; tanggal_kadaluarsa: string; status: string; }

interface MasterTarifRow {
  id: number;
  nama_tarif: string;
  cohort_type: 'LEGACY' | 'NEW';
  tipe_kelas: 'REGULER' | 'PRIVATE';
  jenjang: 'SD' | 'SMP' | 'SMA' | 'UMUM';
  kuota_sesi: number;
  frekuensi_mingguan: number;
  tarif_paket: number;
  tarif_extra_sesi: number;
}

export function PackagesPage() {
  const [masterTarif, setMasterTarif] = useState<MasterTarifRow[]>([]);
  const [savingTarifId, setSavingTarifId] = useState<number | null>(null);
  const [paket, setPaket] = useState<Paket[]>([]);
  const [paketSearch, setPaketSearch] = useState('');
  const [paketPage, setPaketPage] = useState(1);
  const [enrollment, setEnrollment] = useState<Enrollment[]>([]);
  const [enrollSearch, setEnrollSearch] = useState('');
  const [enrollPage, setEnrollPage] = useState(1);
  const [programs, setPrograms] = useState<Array<{ id: number; nama: string }>>([]);
  const [mapel, setMapel] = useState<Array<{ id: number; nama: string }>>([]);
  const [siswa, setSiswa] = useState<Array<{ id: number; nis: string; nama_lengkap: string }>>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [form, setForm] = useState({ program_id: '', mapel_id: '', nama: '', tipe_tagihan: 'kuota', jumlah_sesi: '8', masa_berlaku_hari: '30', harga: '600000' });
  const [enrollForm, setEnrollForm] = useState({ siswa_id: '', paket_id: '' });

  const filteredPaket = useMemo(() => {
    const q = paketSearch.trim().toLowerCase();
    if (!q) return paket;
    return paket.filter((p) => (p.nama || '').toLowerCase().includes(q) || (p.nama_program || '').toLowerCase().includes(q));
  }, [paket, paketSearch]);

  const filteredEnrollment = useMemo(() => {
    const q = enrollSearch.trim().toLowerCase();
    if (!q) return enrollment;
    return enrollment.filter((e) => (e.nama_siswa || '').toLowerCase().includes(q) || (e.nama_paket || '').toLowerCase().includes(q));
  }, [enrollment, enrollSearch]);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const [res, mtRes] = await Promise.all([
        api.get('/paket'),
        api.get('/master-tarif').catch(() => ({ data: { tarif: [] } })),
      ]);
      setPaket(res.data.paket || []);
      setEnrollment(res.data.enrollment || []);
      setPrograms(res.data.refs?.program || []);
      setMapel(res.data.refs?.mapel || []);
      setSiswa(res.data.refs?.siswa || []);
      setMasterTarif(mtRes.data?.tarif || []);
    } catch {
      notify('err', 'Gagal memuat paket belajar.');
    }
  };

  const handleSaveMasterTarif = async (row: MasterTarifRow) => {
    setSavingTarifId(row.id);
    try {
      const res = await api.put(`/master-tarif/${row.id}`, row);
      notify('ok', res.data.message);
      load();
    } catch {
      notify('err', 'Gagal menyimpan master tarif.');
    } finally {
      setSavingTarifId(null);
    }
  };

  useEffect(() => { load(); }, []);

  const addPaket = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/paket', form);
      notify('ok', res.data.message);
      setForm({ ...form, nama: '' });
      load();
    } catch {
      notify('err', 'Gagal membuat paket.');
    }
  };

  const enroll = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/paket/enroll', enrollForm);
      notify('ok', res.data.message);
      setEnrollForm({ siswa_id: '', paket_id: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mendaftarkan paket.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Package className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Paket Belajar & Kuota Sesi
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola paket (`kuota`, `bulanan`, `intensif`) dan daftarkan siswa — tagihan otomatis diterbitkan!
        </p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      {/* Master Data Tarif Dinamis (Lama vs Baru · Reguler vs Private · SD/SMP/SMA/Umum) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold">Master Tarif Siswa Dinamis (Lama vs Baru)</h2>
            <p className="text-xs text-slate-500">
              Isi atau ubah tarif paket &amp; tarif kelebihan sesi (extra charge) per kategori kapan saja tanpa mengubah kode.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2">Kategori</th>
                <th className="px-3 py-2">Kuota/Bln</th>
                <th className="px-3 py-2">Sesi/Mgg</th>
                <th className="px-3 py-2">Tarif Paket (Rp)</th>
                <th className="px-3 py-2">Extra / Sesi (Rp)</th>
                <th className="px-3 py-2 text-right">Simpan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {masterTarif.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2">
                    <div className="font-bold">{row.nama_tarif}</div>
                    <div className="flex gap-1 pt-0.5 text-[10px]">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          row.cohort_type === 'LEGACY'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {row.cohort_type === 'LEGACY' ? 'LAMA' : 'BARU'}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {row.tipe_kelas} • {row.jenjang}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      value={row.kuota_sesi}
                      onChange={(e) =>
                        setMasterTarif((prev) =>
                          prev.map((x) => (x.id === row.id ? { ...x, kuota_sesi: Number(e.target.value) } : x))
                        )
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      value={row.frekuensi_mingguan}
                      onChange={(e) =>
                        setMasterTarif((prev) =>
                          prev.map((x) =>
                            x.id === row.id ? { ...x, frekuensi_mingguan: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={row.tarif_paket}
                      onChange={(e) =>
                        setMasterTarif((prev) =>
                          prev.map((x) => (x.id === row.id ? { ...x, tarif_paket: Number(e.target.value) } : x))
                        )
                      }
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={row.tarif_extra_sesi}
                      onChange={(e) =>
                        setMasterTarif((prev) =>
                          prev.map((x) =>
                            x.id === row.id ? { ...x, tarif_extra_sesi: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      disabled={savingTarifId === row.id}
                      onClick={() => handleSaveMasterTarif(row)}
                      className="rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-edua-navy-dark disabled:opacity-50"
                    >
                      {savingTarifId === row.id ? '...' : 'Simpan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5">
          <form onSubmit={addPaket} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Buat Paket Baru</h2>
            <input required placeholder="Nama Paket (mis. Reguler 8 Sesi)" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <select required value={form.program_id} onChange={(e) => setForm({ ...form, program_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Program * --</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
            <select value={form.mapel_id} onChange={(e) => setForm({ ...form, mapel_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Mapel (Opsional) --</option>
              {mapel.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={1} placeholder="Jml Sesi" value={form.jumlah_sesi} onChange={(e) => setForm({ ...form, jumlah_sesi: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
              <input type="number" min={1} placeholder="Masa (hari)" value={form.masa_berlaku_hari} onChange={(e) => setForm({ ...form, masa_berlaku_hari: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <RupiahInput required placeholder="Harga Paket (Rp)" value={form.harga} onValueChange={(v) => setForm({ ...form, harga: v })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan Paket
            </button>
          </form>

          <form onSubmit={enroll} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-1.5 text-sm font-bold"><UserPlus className="h-4 w-4 text-emerald-600" /> Daftarkan Siswa ke Paket</h2>
            <select required value={enrollForm.siswa_id} onChange={(e) => setEnrollForm({ ...enrollForm, siswa_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Siswa * --</option>
              {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.nis})</option>)}
            </select>
            <select required value={enrollForm.paket_id} onChange={(e) => setEnrollForm({ ...enrollForm, paket_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Paket * --</option>
              {paket.map((p) => <option key={p.id} value={p.id}>{p.nama} ({formatRupiah(p.harga)})</option>)}
            </select>
            <button className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700">
              Enroll + Terbitkan Tagihan
            </button>
          </form>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="text-xs font-bold uppercase text-slate-500">Daftar Paket ({filteredPaket.length})</span>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={paketSearch}
                  onChange={(e) => { setPaketSearch(e.target.value); setPaketPage(1); }}
                  placeholder="Cari paket..."
                  className="w-40 rounded-lg border border-slate-200 bg-white py-1 pl-7 pr-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPaket.length === 0 ? (
                  <tr><td className="px-4 py-8 text-center text-xs text-slate-400">Belum ada paket belajar.</td></tr>
                ) : (
                  filteredPaket.slice((paketPage - 1) * 10, paketPage * 10).map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3"><div className="font-bold">{p.nama}</div><div className="text-[11px] text-slate-400">{p.nama_program} • {p.jumlah_sesi} sesi • {p.masa_berlaku_hari} hari</div></td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-edua-navy dark:text-blue-300">{formatRupiah(p.harga)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
            <PaginationBar page={paketPage} totalItems={filteredPaket.length} onPageChange={setPaketPage} label="paket" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="text-xs font-bold uppercase text-slate-500">Kuota Paket Siswa ({filteredEnrollment.length})</span>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={enrollSearch}
                  onChange={(e) => { setEnrollSearch(e.target.value); setEnrollPage(1); }}
                  placeholder="Cari siswa / paket..."
                  className="w-40 rounded-lg border border-slate-200 bg-white py-1 pl-7 pr-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-400 dark:border-slate-800">
                <tr><th className="px-4 py-2">Siswa</th><th className="px-4 py-2">Paket</th><th className="px-4 py-2 text-center">Sisa Kuota</th><th className="px-4 py-2 text-right">Berlaku s.d.</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEnrollment.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Belum ada enrollment siswa.</td></tr>
                ) : (
                  filteredEnrollment.slice((enrollPage - 1) * 10, enrollPage * 10).map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-2.5 font-semibold">{e.nama_siswa}</td>
                      <td className="px-4 py-2.5">{e.nama_paket}</td>
                      <td className="px-4 py-2.5 text-center font-mono font-bold text-edua-navy">{e.sisa_sesi}/{e.total_sesi}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-500">{formatDateID(e.tanggal_kadaluarsa)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
            <PaginationBar page={enrollPage} totalItems={filteredEnrollment.length} onPageChange={setEnrollPage} label="enrollment" />
          </div>
        </div>
      </div>
    </div>
  );
}
