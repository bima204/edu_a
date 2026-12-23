import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Plus, Trash2, CheckCircle2, AlertCircle, Repeat, Clock, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface Sesi {
  id: number;
  siswa_id: number | null;
  nama_siswa: string | null;
  nama_mapel: string;
  kode_mapel: string;
  nama_tutor_utama: string;
  nama_tutor_aktual: string;
  tutor_utama_id: number;
  tutor_aktual_id: number;
  nama_lokasi: string | null;
  waktu_mulai: string;
  waktu_selesai: string;
  nominal_honor: number;
  status: 'terjadwal' | 'berlangsung' | 'selesai' | 'tidak_hadir' | 'izin' | 'dibatalkan';
  status_pengganti: string | null;
}

interface RefOption { id: number; nama_lengkap?: string; nama?: string; kode?: string; tarif_per_sesi?: number; }

const STATUS_BADGE: Record<Sesi['status'], string> = {
  terjadwal: 'bg-edua-navy-soft text-edua-navy',
  berlangsung: 'bg-amber-50 text-amber-800',
  selesai: 'bg-emerald-50 text-emerald-700',
  tidak_hadir: 'bg-edua-red-soft text-edua-red',
  izin: 'bg-purple-50 text-purple-700',
  dibatalkan: 'bg-slate-100 text-slate-500',
};

export function ScheduleBoardPage() {
  const [rows, setRows] = useState<Sesi[]>([]);
  const [siswa, setSiswa] = useState<RefOption[]>([]);
  const [tutor, setTutor] = useState<RefOption[]>([]);
  const [mapel, setMapel] = useState<RefOption[]>([]);
  const [rombels, setRombels] = useState<Array<{ id: number; nama_rombel: string; jenjang: string; nama_tutor: string | null; frekuensi_mingguan: number; jumlah_siswa: number; anggota: Array<{ siswa_id: number; nama_lengkap: string }> }>>([]);
  const [rutinList, setRutinList] = useState<Array<{ id: number; tipe_kelas: string; nama_rombel: string | null; nama_siswa: string | null; nama_tutor: string; hari: string; jam_mulai: string; jam_selesai: string; lokasi: string }>>([]);
  const [activeTab, setActiveTab] = useState<'sesi' | 'rombel' | 'rutin'>('sesi');
  const [viewMode, setViewMode] = useState<'all' | 'tutor' | 'lokasi'>('all');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const navigate = useNavigate();

  const [rombelForm, setRombelForm] = useState({ nama_rombel: '', jenjang: 'SD', tutor_id: '', mapel_id: '', frekuensi_mingguan: '2', ruangan_atau_link: '', siswa_ids: [] as number[] });
  const [rutinForm, setRutinForm] = useState({ tipe_kelas: 'REGULER', rombel_id: '', siswa_id: '', tutor_id: '', mapel_id: '', hari: 'Senin', jam_mulai: '16:00', jam_selesai: '17:30', lokasi: 'DI_TEMPAT' });
  const [rescheduleSesi, setRescheduleSesi] = useState<Sesi | null>(null);
  const [rescheduleForm, setRescheduleForm] = useState({ tanggal: '', jam_mulai: '16:00', jam_selesai: '17:30', lokasi: 'DI_TEMPAT', catatan_reschedule: '' });
  const [absenSesi, setAbsenSesi] = useState<Sesi | null>(null);
  const [absenLokasi, setAbsenLokasi] = useState('DI_TEMPAT');
  const [absenStatus, setAbsenStatus] = useState('HADIR');

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    siswa_id: '',
    mapel_id: '',
    tutor_utama_id: '',
    nama_lokasi: 'Ruang 1 EduA',
    tanggal: today,
    jam_mulai: '16:00',
    jam_selesai: '17:30',
    nominal_honor: '',
  });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const [res, rRes, jrRes] = await Promise.all([
        api.get('/sesi'),
        api.get('/rombel').catch(() => ({ data: { rombel: [] } })),
        api.get('/jadwal-rutin').catch(() => ({ data: { jadwal_rutin: [] } })),
      ]);
      setRows(res.data.sesi || []);
      setSiswa(res.data.refs?.siswa || []);
      setTutor(res.data.refs?.tutor || []);
      setMapel(res.data.refs?.mapel || []);
      setRombels(rRes.data?.rombel || []);
      setRutinList(jrRes.data?.jadwal_rutin || []);
    } catch {
      notify('err', 'Gagal memuat jadwal sesi.');
    }
  };

  const handleCreateRombel = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/rombel', rombelForm);
      notify('ok', res.data.message);
      setRombelForm({ nama_rombel: '', jenjang: 'SD', tutor_id: '', mapel_id: '', frekuensi_mingguan: '2', ruangan_atau_link: '', siswa_ids: [] });
      load();
    } catch {
      notify('err', 'Gagal membuat rombel.');
    }
  };

  const handleCreateRutin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/jadwal-rutin', rutinForm);
      notify('ok', res.data.message);
      load();
    } catch {
      notify('err', 'Gagal menyimpan jadwal rutin.');
    }
  };

  const handleGenerateFromRutin = async () => {
    try {
      const res = await api.post('/jadwal-rutin/generate', { weeks: 4 });
      notify('ok', res.data.message);
      setActiveTab('sesi');
      load();
    } catch {
      notify('err', 'Gagal generate sesi rutin.');
    }
  };

  const handleSaveReschedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!rescheduleSesi) return;
    try {
      const res = await api.patch(`/sesi/${rescheduleSesi.id}/reschedule`, {
        waktu_mulai: `${rescheduleForm.tanggal} ${rescheduleForm.jam_mulai}:00`,
        waktu_selesai: `${rescheduleForm.tanggal} ${rescheduleForm.jam_selesai}:00`,
        lokasi: rescheduleForm.lokasi,
        catatan_reschedule: rescheduleForm.catatan_reschedule,
      });
      notify('ok', res.data.message);
      setRescheduleSesi(null);
      load();
    } catch {
      notify('err', 'Gagal reschedule sesi.');
    }
  };

  const handleSaveAbsen = async (e: FormEvent) => {
    e.preventDefault();
    if (!absenSesi || !absenSesi.siswa_id) return;
    try {
      const res = await api.post(`/sesi/${absenSesi.id}/kehadiran`, {
        lokasi: absenLokasi,
        items: [{ siswa_id: absenSesi.siswa_id, status_hadir: absenStatus }],
      });
      notify('ok', res.data.message);
      setAbsenSesi(null);
      load();
    } catch {
      notify('err', 'Gagal menyimpan absensi.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/sesi', {
        siswa_id: form.siswa_id ? Number(form.siswa_id) : null,
        mapel_id: Number(form.mapel_id),
        tutor_utama_id: Number(form.tutor_utama_id),
        nama_lokasi: form.nama_lokasi,
        waktu_mulai: `${form.tanggal} ${form.jam_mulai}:00`,
        waktu_selesai: `${form.tanggal} ${form.jam_selesai}:00`,
        nominal_honor: form.nominal_honor ? Number(form.nominal_honor) : undefined,
      });
      notify('ok', res.data.message);
      setForm({ ...form, nominal_honor: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menjadwalkan sesi.');
    }
  };

  const handleStatus = async (id: number, status: Sesi['status']) => {
    try {
      await api.patch(`/sesi/${id}/status`, { status });
      load();
    } catch {
      notify('err', 'Gagal mengubah status sesi.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/sesi/${id}`);
      notify('ok', 'Sesi dihapus.');
      load();
    } catch {
      notify('err', 'Gagal menghapus sesi.');
    }
  };

  const grouped: Record<string, Sesi[]> =
    viewMode === 'all'
      ? { 'Semua Jadwal': rows }
      : rows.reduce<Record<string, Sesi[]>>((acc, s) => {
          const key = viewMode === 'tutor' ? s.nama_tutor_aktual : s.nama_lokasi || 'Tanpa Lokasi';
          if (!acc[key]) acc[key] = [];
          acc[key].push(s);
          return acc;
        }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Calendar className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Schedule Board
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Penjadwalan anti-bentrok tutor dengan pengalihan otomatis ke <strong>Substitute Tutor</strong>.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          {([
            ['all', 'Semua'],
            ['tutor', 'Per Tutor'],
            ['lokasi', 'Per Ruang'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setViewMode(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === key ? 'bg-edua-navy text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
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

      {/* Sub-Menu Penjadwalan */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'sesi' as const, label: 'Daftar Sesi & Reschedule' },
          { key: 'rombel' as const, label: `Rombel / Kelas Umum (${rombels.length})` },
          { key: 'rutin' as const, label: `Jadwal Rutin Mingguan (${rutinList.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              activeTab === t.key
                ? 'bg-edua-navy text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'rombel' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleCreateRombel} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Buat Rombel Kelas Reguler (1 Sesi : Banyak Siswa)</h2>
            <input
              required
              placeholder="Nama Rombel (mis. Reguler SMP Sore A) *"
              value={rombelForm.nama_rombel}
              onChange={(e) => setRombelForm({ ...rombelForm, nama_rombel: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={rombelForm.jenjang}
                onChange={(e) => setRombelForm({ ...rombelForm, jenjang: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="SD">Jenjang SD</option>
                <option value="SMP">Jenjang SMP</option>
                <option value="SMA">Jenjang SMA</option>
                <option value="UMUM">Umum / TOEFL</option>
              </select>
              <input
                type="number"
                min={1}
                placeholder="Sesi/Mgg"
                value={rombelForm.frekuensi_mingguan}
                onChange={(e) => setRombelForm({ ...rombelForm, frekuensi_mingguan: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <select
              value={rombelForm.tutor_id}
              onChange={(e) => setRombelForm({ ...rombelForm, tutor_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Tutor Penanggung Jawab --</option>
              {tutor.map((t) => <option key={t.id} value={t.id}>{t.nama_lengkap}</option>)}
            </select>
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2.5 text-xs dark:border-slate-700">
              <div className="font-bold text-slate-500 mb-1">Pilih Siswa Anggota Rombel:</div>
              {siswa.map((s) => (
                <label key={s.id} className="flex items-center gap-2 py-0.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rombelForm.siswa_ids.includes(s.id)}
                    onChange={(e) =>
                      setRombelForm((prev) => ({
                        ...prev,
                        siswa_ids: e.target.checked
                          ? [...prev.siswa_ids, s.id]
                          : prev.siswa_ids.filter((id) => id !== s.id),
                      }))
                    }
                  />
                  <span>{s.nama_lengkap}</span>
                </label>
              ))}
            </div>
            <button className="w-full rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              Simpan Rombel
            </button>
          </form>
          <div className="space-y-3 lg:col-span-2">
            {rombels.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
                Belum ada rombel kelas reguler.
              </div>
            ) : (
              rombels.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-sm">{r.nama_rombel}</span>
                      <span className="ml-2 rounded-full bg-edua-navy-soft px-2 py-0.5 text-[10px] font-bold text-edua-navy">
                        {r.jenjang} • {r.frekuensi_mingguan}x/minggu
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">{r.jumlah_siswa} siswa</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Tutor: {r.nama_tutor || '-'}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.anggota?.map((a) => (
                      <span key={a.siswa_id} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold">
                        {a.nama_lengkap}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'rutin' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleCreateRutin} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Jadwal Rutin Mingguan</h2>
            <select
              value={rutinForm.tipe_kelas}
              onChange={(e) => setRutinForm({ ...rutinForm, tipe_kelas: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="REGULER">Reguler (Rombel / Banyak Siswa)</option>
              <option value="PRIVATE">Private (1 Siswa)</option>
            </select>
            {rutinForm.tipe_kelas === 'REGULER' ? (
              <select
                required
                value={rutinForm.rombel_id}
                onChange={(e) => setRutinForm({ ...rutinForm, rombel_id: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">-- Pilih Rombel --</option>
                {rombels.map((r) => <option key={r.id} value={r.id}>{r.nama_rombel} ({r.jenjang})</option>)}
              </select>
            ) : (
              <select
                required
                value={rutinForm.siswa_id}
                onChange={(e) => setRutinForm({ ...rutinForm, siswa_id: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">-- Pilih Siswa Private --</option>
                {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
              </select>
            )}
            <select
              required
              value={rutinForm.tutor_id}
              onChange={(e) => setRutinForm({ ...rutinForm, tutor_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Tutor * --</option>
              {tutor.map((t) => <option key={t.id} value={t.id}>{t.nama_lengkap}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={rutinForm.hari}
                onChange={(e) => setRutinForm({ ...rutinForm, hari: e.target.value })}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
              <input type="time" value={rutinForm.jam_mulai} onChange={(e) => setRutinForm({ ...rutinForm, jam_mulai: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
              <input type="time" value={rutinForm.jam_selesai} onChange={(e) => setRutinForm({ ...rutinForm, jam_selesai: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <select
              value={rutinForm.lokasi}
              onChange={(e) => setRutinForm({ ...rutinForm, lokasi: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="DI_TEMPAT">Di Cabang / Tempat EduA</option>
              <option value="DI_RUMAH_SISWA">Di Rumah Siswa (+ Transport Fee)</option>
              <option value="ONLINE">Online</option>
            </select>
            <button className="w-full rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              Simpan Jadwal Rutin
            </button>
          </form>
          <div className="space-y-3 lg:col-span-2">
            <div className="flex items-center justify-between rounded-2xl border border-edua-navy/20 bg-edua-navy-soft/50 p-4">
              <div className="text-xs text-slate-700">
                <strong>Auto-Generate Sesi:</strong> Buat otomatis jadwal pertemuan 4 minggu ke depan dari seluruh template rutin aktif.
              </div>
              <button
                type="button"
                onClick={handleGenerateFromRutin}
                className="shrink-0 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark"
              >
                Generate 4 Minggu
              </button>
            </div>
            <div className="space-y-2">
              {rutinList.map((jr) => (
                <div key={jr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold mr-2">{jr.tipe_kelas}</span>
                    <strong>{jr.nama_rombel || jr.nama_siswa || '-'}</strong> — {jr.hari}, {jr.jam_mulai.slice(0, 5)}–{jr.jam_selesai.slice(0, 5)}
                    <div className="text-[11px] text-slate-500 mt-0.5">Tutor: {jr.nama_tutor} • Lokasi: {jr.lokasi}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sesi' && (
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Jadwalkan Sesi Baru</h2>

          <select
            required
            value={form.mapel_id}
            onChange={(e) => setForm({ ...form, mapel_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Mata Pelajaran * --</option>
            {mapel.map((m) => (
              <option key={m.id} value={m.id}>{m.kode} - {m.nama}</option>
            ))}
          </select>

          <select
            required
            value={form.tutor_utama_id}
            onChange={(e) => {
              const selected = tutor.find((t) => String(t.id) === e.target.value);
              setForm({
                ...form,
                tutor_utama_id: e.target.value,
                nominal_honor: selected?.tarif_per_sesi ? String(selected.tarif_per_sesi) : form.nominal_honor,
              });
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Tutor Utama * --</option>
            {tutor.map((t) => (
              <option key={t.id} value={t.id}>{t.nama_lengkap} ({formatRupiah(t.tarif_per_sesi)})</option>
            ))}
          </select>

          <select
            value={form.siswa_id}
            onChange={(e) => setForm({ ...form, siswa_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Siswa (Opsional) --</option>
            {siswa.map((s) => (
              <option key={s.id} value={s.id}>{s.nama_lengkap}</option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={form.jam_mulai}
              onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={form.jam_selesai}
              onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Ruang"
              value={form.nama_lokasi}
              onChange={(e) => setForm({ ...form, nama_lokasi: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <input
            type="number"
            min={0}
            placeholder="Honor Sesi (Rp, otomatis ikut tarif tutor)"
            value={form.nominal_honor}
            onChange={(e) => setForm({ ...form, nominal_honor: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />

          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Jadwal
          </button>
        </form>

        <div className="space-y-4 lg:col-span-2">
          {Object.entries(grouped).map(([groupTitle, items]) => (
            <div key={groupTitle} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                {groupTitle} ({items.length})
              </div>
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-400">
                  Belum ada jadwal sesi. Tambahkan jadwal di form sebelah kiri!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((s) => {
                    const isReplaced = s.tutor_utama_id !== s.tutor_aktual_id;
                    return (
                      <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">{s.nama_mapel}</span>
                            {s.nama_siswa && <span className="text-xs text-slate-500">• {s.nama_siswa}</span>}
                            {isReplaced && (
                              <span className="rounded-full bg-edua-red-soft px-2 py-0.5 text-[10px] font-bold text-edua-red">
                                Digantikan
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Clock className="h-3 w-3" />
                              {formatDateID(s.waktu_mulai)} {formatTime24(s.waktu_mulai)}–{formatTime24(s.waktu_selesai)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {s.nama_lokasi || '-'}
                            </span>
                            <span>
                              Tutor:{' '}
                              <strong className="text-slate-700 dark:text-slate-200">{s.nama_tutor_aktual}</strong>
                              {isReplaced && <span className="text-slate-400"> (awal: {s.nama_tutor_utama})</span>}
                            </span>
                            <span className="font-mono font-semibold text-edua-navy dark:text-blue-300">
                              {formatRupiah(s.nominal_honor)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <select
                            value={s.status}
                            onChange={(e) => handleStatus(s.id, e.target.value as Sesi['status'])}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold outline-none ${STATUS_BADGE[s.status]}`}
                          >
                            <option value="terjadwal">Terjadwal</option>
                            <option value="berlangsung">Berlangsung</option>
                            <option value="selesai">Selesai</option>
                            <option value="tidak_hadir">Tidak Hadir</option>
                            <option value="izin">Izin</option>
                            <option value="dibatalkan">Batal</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setAbsenSesi(s);
                              setAbsenLokasi('DI_TEMPAT');
                              setAbsenStatus('HADIR');
                            }}
                            className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            Absen &amp; Lokasi
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleSesi(s);
                              setRescheduleForm({
                                tanggal: String(s.waktu_mulai).slice(0, 10),
                                jam_mulai: formatTime24(s.waktu_mulai),
                                jam_selesai: formatTime24(s.waktu_selesai),
                                lokasi: 'DI_TEMPAT',
                                catatan_reschedule: '',
                              });
                            }}
                            className="rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => navigate('/substitutes')}
                            title="Ajukan Pengganti / Alihkan Honor"
                            className="rounded-lg bg-edua-navy-soft p-1.5 text-edua-navy hover:bg-edua-navy hover:text-white"
                          >
                            <Repeat className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      )}

      {rescheduleSesi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSaveReschedule} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h3 className="text-sm font-extrabold">Reschedule Sesi (Tanpa Ubah Jadwal Rutin)</h3>
            <input type="date" required value={rescheduleForm.tanggal} onChange={(e) => setRescheduleForm({ ...rescheduleForm, tanggal: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <div className="grid grid-cols-2 gap-2">
              <input type="time" required value={rescheduleForm.jam_mulai} onChange={(e) => setRescheduleForm({ ...rescheduleForm, jam_mulai: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
              <input type="time" required value={rescheduleForm.jam_selesai} onChange={(e) => setRescheduleForm({ ...rescheduleForm, jam_selesai: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <select value={rescheduleForm.lokasi} onChange={(e) => setRescheduleForm({ ...rescheduleForm, lokasi: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="DI_TEMPAT">Di Cabang / Tempat EduA</option>
              <option value="DI_RUMAH_SISWA">Di Rumah Siswa (+ Transport)</option>
              <option value="ONLINE">Online</option>
            </select>
            <input placeholder="Catatan reschedule (opsional)" value={rescheduleForm.catatan_reschedule} onChange={(e) => setRescheduleForm({ ...rescheduleForm, catatan_reschedule: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRescheduleSesi(null)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">Batal</button>
              <button type="submit" className="rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white">Simpan Reschedule</button>
            </div>
          </form>
        </div>
      )}

      {absenSesi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSaveAbsen} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h3 className="text-sm font-extrabold">Catat Kehadiran &amp; Lokasi</h3>
            <div className="text-xs text-slate-500">Siswa: <strong>{absenSesi.nama_siswa || '-'}</strong></div>
            <select value={absenStatus} onChange={(e) => setAbsenStatus(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
              <option value="HADIR">HADIR</option>
              <option value="ALPA">ALPA (Belum Berangkat)</option>
              <option value="IZIN">IZIN</option>
              <option value="SAKIT">SAKIT</option>
            </select>
            <select value={absenLokasi} onChange={(e) => setAbsenLokasi(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
              <option value="DI_TEMPAT">Lokasi: Di Tempat EduA</option>
              <option value="DI_RUMAH_SISWA">Lokasi: Di Rumah Siswa (+ Transport Fee)</option>
              <option value="ONLINE">Lokasi: Online</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAbsenSesi(null)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">Batal</button>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">Simpan Kehadiran</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
