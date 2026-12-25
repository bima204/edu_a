import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Calendar, Plus, Trash2, CheckCircle2, AlertCircle, Repeat, Clock, MapPin, ChevronLeft, ChevronRight, Search, ChevronDown, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface Sesi {
  id: number;
  siswa_id: number | null;
  mapel_id: number;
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

interface RefOption {
  id: number;
  nama_lengkap?: string;
  nama?: string;
  kode?: string;
  tarif_per_sesi?: number;
  jenjang_kelas?: string | null;
  program_minat?: string | null;
  nama_ortu?: string | null;
  telepon_wali?: string | null;
}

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
  const [calMonth, setCalMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [selectedDate, setSelectedDate] = useState<string | null>(() => new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [addStudentPick, setAddStudentPick] = useState<Record<string, string>>({});
  const [openAddPickerKey, setOpenAddPickerKey] = useState<string | null>(null);
  const [addPickerQuery, setAddPickerQuery] = useState('');
  const [screenByMapel, setScreenByMapel] = useState(true);
  const [classMode, setClassMode] = useState<'REGULER' | 'PRIVATE'>('REGULER');
  const [selectedSiswaIds, setSelectedSiswaIds] = useState<number[]>([]);
  const [siswaOpen, setSiswaOpen] = useState(false);
  const [siswaQuery, setSiswaQuery] = useState('');
  const siswaBoxRef = useRef<HTMLDivElement | null>(null);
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

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (siswaBoxRef.current && !siswaBoxRef.current.contains(e.target as Node)) {
        setSiswaOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isStudentMatchMapel = (st: RefOption, mapelIdStr: string) => {
    if (!mapelIdStr) return true;
    const mp = mapel.find((m) => String(m.id) === String(mapelIdStr));
    if (!mp) return true;
    const code = (mp.kode || '').toUpperCase();
    const mName = (mp.nama || '').toLowerCase();
    const jenjang = (st.jenjang_kelas || '').toLowerCase();
    const minat = (st.program_minat || '').toLowerCase();

    if (minat && mName && (minat.includes(mName) || mName.includes(minat))) return true;
    if (code === 'CHILD' || mName.includes('children')) return jenjang.includes('sd') || jenjang.includes('tk') || jenjang.includes('preschool') || jenjang.includes('mi');
    if (code === 'TEEN' || mName.includes('teen')) return jenjang.includes('smp') || jenjang.includes('sma') || jenjang.includes('mts') || jenjang.includes('smk');
    if (code === 'MTK' || code === 'TKA' || mName.includes('matematika') || mName.includes('tka')) return jenjang.includes('sd') || jenjang.includes('smp') || jenjang.includes('mi') || jenjang.includes('mts');
    if (code === 'GEN' || code === 'ESP') return jenjang.includes('sma') || jenjang.includes('smk') || jenjang.includes('dewasa') || jenjang.includes('umum') || jenjang.includes('kuliah') || !jenjang;
    return true;
  };

  const filteredSiswaOptions = useMemo(() => {
    const q = siswaQuery.trim().toLowerCase();
    return siswa.filter((s) => {
      if (screenByMapel && form.mapel_id && !isStudentMatchMapel(s, form.mapel_id)) return false;
      if (!q) return true;
      return (
        (s.nama_lengkap || '').toLowerCase().includes(q) ||
        (s.jenjang_kelas || '').toLowerCase().includes(q) ||
        (s.program_minat || '').toLowerCase().includes(q) ||
        (s.nama_ortu || '').toLowerCase().includes(q)
      );
    });
  }, [siswa, siswaQuery, screenByMapel, form.mapel_id, mapel]);

  const selectedSiswaList = useMemo(
    () => siswa.filter((s) => selectedSiswaIds.includes(s.id)),
    [siswa, selectedSiswaIds]
  );

  const toggleSiswaSelection = (id: number) => {
    if (classMode === 'PRIVATE') {
      setSelectedSiswaIds([id]);
      setSiswaOpen(false);
      setSiswaQuery('');
      return;
    }
    setSelectedSiswaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const formattedHonorDisplay = useMemo(() => {
    const digits = String(form.nominal_honor || '').replace(/\D/g, '');
    if (!digits) return '';
    return `Rp ${Number(digits).toLocaleString('id-ID')}`;
  }, [form.nominal_honor]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/sesi', {
        siswa_id: selectedSiswaIds[0] || null,
        siswa_ids: selectedSiswaIds,
        mapel_id: Number(form.mapel_id),
        tutor_utama_id: Number(form.tutor_utama_id),
        nama_lokasi: form.nama_lokasi,
        waktu_mulai: `${form.tanggal} ${form.jam_mulai}:00`,
        waktu_selesai: `${form.tanggal} ${form.jam_selesai}:00`,
        nominal_honor: form.nominal_honor ? Number(form.nominal_honor) : undefined,
      });
      notify('ok', res.data.message);
      setForm({ ...form, nominal_honor: '' });
      setSelectedSiswaIds([]);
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

  const sessionCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of rows) {
      const d = String(s.waktu_mulai || '').slice(0, 10);
      if (d) map[d] = (map[d] || 0) + 1;
    }
    return map;
  }, [rows]);

  const calendarDays = useMemo(() => {
    const [yStr, mStr] = calMonth.split('-');
    const year = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    const firstDay = new Date(year, monthIdx, 1);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    // Monday-first offset (0=Mon .. 6=Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: Array<{ date: string | null; day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ date: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(monthIdx + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ date: `${year}-${mm}-${dd}`, day: d });
    }
    return cells;
  }, [calMonth]);

  const shiftCalMonth = (delta: number) => {
    const [yStr, mStr] = calMonth.split('-');
    const dt = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
    setCalMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
  };

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((s) => {
      if (selectedDate && String(s.waktu_mulai || '').slice(0, 10) !== selectedDate) return false;
      if (!q) return true;
      return (
        (s.nama_mapel || '').toLowerCase().includes(q) ||
        (s.nama_siswa || '').toLowerCase().includes(q) ||
        (s.nama_tutor_aktual || '').toLowerCase().includes(q) ||
        (s.nama_lokasi || '').toLowerCase().includes(q)
      );
    });
  }, [rows, selectedDate, searchQuery]);

  interface ClassGroup {
    key: string;
    mapel_id: number;
    tutor_utama_id: number;
    nama_mapel: string;
    waktu_mulai: string;
    waktu_selesai: string;
    nama_lokasi: string | null;
    nama_tutor_aktual: string;
    nama_tutor_utama: string;
    isReplaced: boolean;
    nominal_honor: number;
    items: Sesi[];
  }

  const toMysqlDt = (isoOrDt: string) => {
    const s = String(isoOrDt || '');
    if (s.includes('T')) {
      const d = new Date(s);
      if (!Number.isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
      }
    }
    return s.slice(0, 19).replace('T', ' ');
  };

  const handleAddStudentToGroup = async (grp: ClassGroup) => {
    const sid = Number(addStudentPick[grp.key] || 0);
    if (!sid) return;
    try {
      const res = await api.post('/sesi', {
        siswa_id: sid,
        siswa_ids: [sid],
        mapel_id: grp.mapel_id,
        tutor_utama_id: grp.tutor_utama_id,
        nama_lokasi: grp.nama_lokasi || 'Ruang Utama',
        waktu_mulai: toMysqlDt(grp.waktu_mulai),
        waktu_selesai: toMysqlDt(grp.waktu_selesai),
        nominal_honor: grp.nominal_honor,
        allow_same_slot: true,
      });
      notify('ok', res.data?.message || 'Siswa ditambahkan ke kelas!');
      setAddStudentPick((p) => ({ ...p, [grp.key]: '' }));
      setOpenAddPickerKey(null);
      setAddPickerQuery('');
      setExpandedGroups((p) => ({ ...p, [grp.key]: true }));
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah siswa ke kelas.');
    }
  };

  const classGroups = useMemo(() => {
    const map = new Map<string, ClassGroup>();
    for (const s of filteredRows) {
      const slotKey = [
        String(s.waktu_mulai || '').slice(0, 16),
        String(s.waktu_selesai || '').slice(0, 16),
        s.nama_mapel,
        s.tutor_aktual_id,
        s.nama_lokasi || '',
      ].join('|');
      let grp = map.get(slotKey);
      if (!grp) {
        grp = {
          key: slotKey,
          mapel_id: s.mapel_id,
          tutor_utama_id: s.tutor_utama_id,
          nama_mapel: s.nama_mapel,
          waktu_mulai: s.waktu_mulai,
          waktu_selesai: s.waktu_selesai,
          nama_lokasi: s.nama_lokasi,
          nama_tutor_aktual: s.nama_tutor_aktual,
          nama_tutor_utama: s.nama_tutor_utama,
          isReplaced: s.tutor_utama_id !== s.tutor_aktual_id,
          nominal_honor: s.nominal_honor,
          items: [],
        };
        map.set(slotKey, grp);
      }
      grp.items.push(s);
    }
    return Array.from(map.values());
  }, [filteredRows]);

  const totalPages = Math.max(1, Math.ceil(classGroups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedGroups = useMemo(
    () => classGroups.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [classGroups, safePage]
  );

  const groupedSections: Record<string, ClassGroup[]> =
    viewMode === 'all'
      ? { [selectedDate ? `Jadwal ${formatDateID(selectedDate)}` : 'Semua Jadwal']: pagedGroups }
      : pagedGroups.reduce<Record<string, ClassGroup[]>>((acc, g) => {
          const key = viewMode === 'tutor' ? g.nama_tutor_aktual : g.nama_lokasi || 'Tanpa Lokasi';
          if (!acc[key]) acc[key] = [];
          acc[key].push(g);
          return acc;
        }, {});

  return (
    <div className="space-y-6 pb-10">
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
            <div className="flex flex-wrap gap-1.5">
              {[
                ['13:00', '14:30'],
                ['14:30', '16:00'],
                ['16:00', '17:30'],
                ['18:30', '20:00'],
              ].map(([start, end]) => (
                <button
                  key={start}
                  type="button"
                  onClick={() => setRutinForm({ ...rutinForm, jam_mulai: start, jam_selesai: end })}
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                    rutinForm.jam_mulai === start
                      ? 'bg-edua-navy text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {start}
                </button>
              ))}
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
      <div className="space-y-6">
        {/* Kalender Interaktif Bulanan */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftCalMonth(-1)}
                className="rounded-xl border border-slate-200 p-1.5 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[140px] text-center text-sm font-extrabold text-slate-900 dark:text-white">
                {new Date(`${calMonth}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </span>
              <button
                type="button"
                onClick={() => shiftCalMonth(1)}
                className="rounded-xl border border-slate-200 p-1.5 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 hidden sm:inline">Klik tanggal untuk isi form &amp; filter jadwal:</span>
              <button
                type="button"
                onClick={() => {
                  const today = new Date().toISOString().slice(0, 10);
                  setCalMonth(today.slice(0, 7));
                  setSelectedDate(today);
                  setForm((prev) => ({ ...prev, tanggal: today }));
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(null);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 font-bold transition ${
                  selectedDate === null
                    ? 'bg-edua-navy text-white'
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                Semua Tanggal ({rows.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400 mb-1.5">
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => (
              <div key={h} className="py-1">{h}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.date || !cell.day) {
                return <div key={`empty-${idx}`} className="h-12 rounded-xl bg-slate-50/40 dark:bg-slate-800/20" />;
              }
              const cnt = sessionCountByDate[cell.date] || 0;
              const isSelected = selectedDate === cell.date;
              const isFormDate = form.tanggal === cell.date;
              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.date);
                    setForm((prev) => ({ ...prev, tanggal: cell.date! }));
                    setPage(1);
                  }}
                  className={`flex h-12 flex-col items-center justify-center rounded-xl border text-xs transition ${
                    isSelected
                      ? 'border-edua-navy bg-edua-navy text-white shadow-xs'
                      : isFormDate
                        ? 'border-blue-400 bg-blue-50 text-edua-navy dark:bg-blue-950/40 dark:text-blue-200'
                        : 'border-slate-200/80 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-bold leading-none">{cell.day}</span>
                  {cnt > 0 && (
                    <span
                      className={`mt-1 rounded-full px-1.5 py-0.2 text-[9px] font-extrabold leading-tight ${
                        isSelected
                          ? cnt >= 10
                            ? 'bg-white text-edua-navy'
                            : 'bg-white/20 text-white'
                          : cnt >= 10
                            ? 'bg-edua-navy text-white dark:bg-blue-500'
                            : 'bg-blue-100 text-edua-navy dark:bg-blue-900/60 dark:text-blue-200'
                      }`}
                    >
                      {cnt} sesi
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Jadwalkan Sesi Baru</h2>
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setClassMode('REGULER')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  classMode === 'REGULER' ? 'bg-edua-navy text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Reguler
              </button>
              <button
                type="button"
                onClick={() => {
                  setClassMode('PRIVATE');
                  setSelectedSiswaIds((prev) => (prev.length > 1 ? [prev[0]] : prev));
                }}
                className={`rounded-lg px-2.5 py-1 transition ${
                  classMode === 'PRIVATE' ? 'bg-edua-navy text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Private
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Mata Pelajaran *
            </label>
            <select
              required
              value={form.mapel_id}
              onChange={(e) => setForm({ ...form, mapel_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Mata Pelajaran * --</option>
              {mapel.map((m) => (
                <option key={m.id} value={m.id}>{m.kode} - {m.nama}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Tutor Utama *
            </label>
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Tutor Utama * --</option>
              {tutor.map((t) => (
                <option key={t.id} value={t.id}>{t.nama_lengkap} ({formatRupiah(t.tarif_per_sesi)})</option>
              ))}
            </select>
          </div>

          {/* Searchable Combobox: Pilih Siswa (Multi-select untuk Reguler, 1 siswa untuk Private) */}
          <div ref={siswaBoxRef} className="relative">
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {classMode === 'REGULER' ? `Siswa Kelas Reguler (${selectedSiswaIds.length} dipilih)` : 'Siswa Private (1 Siswa)'}
              </label>
              {classMode === 'REGULER' && rombels.length > 0 && (
                <select
                  value=""
                  onChange={(e) => {
                    const rb = rombels.find((r) => String(r.id) === e.target.value);
                    if (rb && Array.isArray(rb.anggota)) {
                      setSelectedSiswaIds(rb.anggota.map((a) => a.siswa_id));
                    }
                  }}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-edua-navy outline-none"
                >
                  <option value="">+ Isi dari Rombel</option>
                  {rombels.map((rb) => (
                    <option key={rb.id} value={rb.id}>
                      {rb.nama_rombel} ({rb.jumlah_siswa})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSiswaOpen((o) => !o)}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs outline-none transition focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <span className={selectedSiswaList.length > 0 ? 'font-semibold text-slate-800 dark:text-white truncate' : 'text-slate-400'}>
                {selectedSiswaList.length === 0
                  ? classMode === 'REGULER'
                    ? '-- Pilih 1 atau Beberapa Siswa --'
                    : '-- Pilih Siswa Private --'
                  : selectedSiswaList.length === 1
                    ? selectedSiswaList[0].nama_lengkap
                    : `${selectedSiswaList.length} siswa dipilih (${selectedSiswaList.slice(0, 2).map((s) => s.nama_lengkap?.split(' ')[0]).join(', ')}${selectedSiswaList.length > 2 ? ', ...' : ''})`}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {selectedSiswaIds.length > 0 && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSiswaIds([]);
                    }}
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    title="Hapus semua pilihan siswa"
                  >
                    <X className="h-3 w-3" />
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </span>
            </button>

            {classMode === 'REGULER' && selectedSiswaList.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {selectedSiswaList.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-edua-navy border border-blue-200/80"
                  >
                    {s.nama_lengkap}
                    <button
                      type="button"
                      onClick={() => toggleSiswaSelection(s.id)}
                      className="text-blue-500 hover:text-red-600"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {siswaOpen && (
              <div className="absolute left-0 top-full z-30 mt-1.5 w-full rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="border-b border-slate-100 p-2 space-y-1.5 dark:border-slate-800">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      value={siswaQuery}
                      onChange={(e) => setSiswaQuery(e.target.value)}
                      placeholder="Ketik nama siswa, jenjang, atau ortu..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  {form.mapel_id && (
                    <label className="flex cursor-pointer items-center justify-between gap-2 px-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      <span>Screening otomatis sesuai jenjang/program mapel</span>
                      <input
                        type="checkbox"
                        checked={screenByMapel}
                        onChange={(e) => setScreenByMapel(e.target.checked)}
                        className="accent-edua-navy"
                      />
                    </label>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto p-1">
                  {filteredSiswaOptions.length === 0 ? (
                    <div className="px-3 py-3 text-center text-xs text-slate-400">
                      Nama siswa tidak ditemukan.
                    </div>
                  ) : (
                    filteredSiswaOptions.map((s) => {
                      const checked = selectedSiswaIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleSiswaSelection(s.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                            checked
                              ? 'bg-blue-50 font-bold text-edua-navy dark:bg-blue-950/60 dark:text-blue-200'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold">{s.nama_lengkap}</div>
                            <div className="text-[10px] text-slate-400">
                              {s.jenjang_kelas || 'Jenjang -'} • {s.program_minat || 'Program -'}
                              {s.nama_ortu ? ` • Ortu: ${s.nama_ortu}` : ''}
                            </div>
                          </div>
                          {checked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-edua-navy dark:text-blue-300" />}
                        </button>
                      );
                    })
                  )}
                </div>
                {classMode === 'REGULER' && (
                  <div className="border-t border-slate-100 p-2 text-right dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSiswaOpen(false)}
                      className="rounded-lg bg-edua-navy px-3 py-1 text-[11px] font-bold text-white"
                    >
                      Selesai ({selectedSiswaIds.length})
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Tanggal Sesi
            </label>
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Jam Mulai &amp; Selesai
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                required
                value={form.jam_mulai}
                onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="time"
                required
                value={form.jam_selesai}
                onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                ['13:00', '14:30'],
                ['14:30', '16:00'],
                ['16:00', '17:30'],
                ['18:30', '20:00'],
              ].map(([start, end]) => (
                <button
                  key={start}
                  type="button"
                  onClick={() => setForm({ ...form, jam_mulai: start, jam_selesai: end })}
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                    form.jam_mulai === start
                      ? 'bg-edua-navy text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Jam {start}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Ruangan / Lokasi
            </label>
            <input
              placeholder="Mis. Ruang 1 EduA / Rumah Siswa"
              value={form.nama_lokasi}
              onChange={(e) => setForm({ ...form, nama_lokasi: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Tarif / Fee Sesi
            </label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Rp 0 (otomatis ikut tarif tutor)"
              value={formattedHonorDisplay}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                setForm({ ...form, nominal_honor: digits });
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Jadwal
          </button>
        </form>

        <div className="space-y-4 lg:col-span-2">
          {/* Pencarian & Info Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari mapel, siswa, tutor, atau ruang..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Menampilkan <strong className="text-slate-800 dark:text-white">{pagedGroups.length}</strong> kelas (
              <strong className="text-slate-800 dark:text-white">{filteredRows.length}</strong> siswa)
            </div>
          </div>

          {Object.entries(groupedSections).map(([groupTitle, groups]) => (
            <div key={groupTitle} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                {groupTitle} ({groups.length} kelas)
              </div>
              {groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <Calendar className="h-6 w-6 stroke-[1.5]" />
                  </div>
                  <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {selectedDate ? `Belum ada sesi pada ${formatDateID(selectedDate)}` : 'Belum ada jadwal sesi'}
                  </div>
                  <p className="mt-1 max-w-sm text-xs text-slate-400">
                    Tambahkan sesi baru di form sebelah kiri, atau pilih tanggal lain yang sudah memiliki jadwal.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {selectedDate && rows.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const firstWithData = Object.keys(sessionCountByDate).sort()[0];
                          if (firstWithData) {
                            setCalMonth(firstWithData.slice(0, 7));
                            setSelectedDate(firstWithData);
                            setForm((prev) => ({ ...prev, tanggal: firstWithData }));
                            setPage(1);
                          }
                        }}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-edua-navy hover:bg-blue-100"
                      >
                        Lihat Tanggal Ada Sesi
                      </button>
                    )}
                    {selectedDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(null);
                          setPage(1);
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Tampilkan Semua Tanggal
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {groups.map((grp) => {
                    const isMulti = grp.items.length > 1;
                    const isOpen = !!expandedGroups[grp.key];
                    const first = grp.items[0];
                    return (
                      <div key={grp.key} className="transition">
                        {/* Header Grup Kelas (Klik untuk lihat siswa di dalamnya) */}
                        <div
                          onClick={() => {
                            if (isMulti) {
                              setExpandedGroups((prev) => ({ ...prev, [grp.key]: !prev[grp.key] }));
                            }
                          }}
                          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                            isMulti ? 'cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-900 dark:text-white">{grp.nama_mapel}</span>
                              {isMulti ? (
                                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-edua-navy border border-blue-200/80">
                                  Grup · {grp.items.length} Siswa
                                </span>
                              ) : (
                                first?.nama_siswa && (
                                  <span className="text-xs font-semibold text-slate-500">• {first.nama_siswa}</span>
                                )
                              )}
                              {grp.isReplaced && (
                                <span className="rounded-full bg-edua-red-soft px-2 py-0.5 text-[10px] font-bold text-edua-red">
                                  Digantikan
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Clock className="h-3 w-3" />
                                {formatDateID(grp.waktu_mulai)} {formatTime24(grp.waktu_mulai)}–{formatTime24(grp.waktu_selesai)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {grp.nama_lokasi || '-'}
                              </span>
                              <span>
                                Tutor:{' '}
                                <strong className="text-slate-700 dark:text-slate-200">{grp.nama_tutor_aktual}</strong>
                                {grp.isReplaced && <span className="text-slate-400"> (awal: {grp.nama_tutor_utama})</span>}
                              </span>
                              <span className="font-mono font-semibold text-edua-navy dark:text-blue-300">
                                {formatRupiah(grp.nominal_honor)}
                              </span>
                            </div>
                          </div>

                          {isMulti ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedGroups((prev) => ({ ...prev, [grp.key]: !prev[grp.key] }));
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-edua-navy hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300"
                            >
                              <span>{isOpen ? 'Tutup Daftar' : `Lihat ${grp.items.length} Siswa`}</span>
                              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                          ) : (
                            first && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <select
                                  value={first.status}
                                  onChange={(e) => handleStatus(first.id, e.target.value as Sesi['status'])}
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold outline-none ${STATUS_BADGE[first.status]}`}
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
                                    setAbsenSesi(first);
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
                                    setRescheduleSesi(first);
                                    setRescheduleForm({
                                      tanggal: String(first.waktu_mulai).slice(0, 10),
                                      jam_mulai: formatTime24(first.waktu_mulai),
                                      jam_selesai: formatTime24(first.waktu_selesai),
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
                                <button
                                  type="button"
                                  onClick={() => setExpandedGroups((prev) => ({ ...prev, [grp.key]: !prev[grp.key] }))}
                                  className="rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold text-edua-navy hover:bg-blue-100"
                                  title="Tambah siswa ke sesi ini"
                                >
                                  + Siswa
                                </button>
                                <button onClick={() => handleDelete(first.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            )
                          )}
                        </div>

                        {/* Tambah Siswa pada Sesi Tunggal (jika klik + Siswa) */}
                        {!isMulti && isOpen && (
                          <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/30">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenAddPickerKey((k) => (k === grp.key ? null : grp.key));
                                  setAddPickerQuery('');
                                }}
                                className="flex flex-1 min-w-[200px] items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs dark:border-slate-700 dark:bg-slate-900"
                              >
                                <span className={addStudentPick[grp.key] ? 'font-semibold text-slate-800 dark:text-white' : 'text-slate-400'}>
                                  {siswa.find((st) => String(st.id) === addStudentPick[grp.key])?.nama_lengkap || '-- Pilih Siswa untuk Ditambahkan --'}
                                </span>
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                              </button>
                              <button
                                type="button"
                                disabled={!addStudentPick[grp.key]}
                                onClick={() => handleAddStudentToGroup(grp)}
                                className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" /> Tambah
                              </button>
                            </div>
                            {openAddPickerKey === grp.key && (
                              <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                                <div className="relative mb-1.5">
                                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                  <input
                                    type="text"
                                    autoFocus
                                    value={addPickerQuery}
                                    onChange={(e) => setAddPickerQuery(e.target.value)}
                                    placeholder="Ketik nama siswa..."
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                                  />
                                </div>
                                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                                  {siswa
                                    .filter((st) => !grp.items.some((it) => it.siswa_id === st.id))
                                    .filter((st) => isStudentMatchMapel(st, String(grp.mapel_id)))
                                    .filter((st) => (st.nama_lengkap || '').toLowerCase().includes(addPickerQuery.trim().toLowerCase()))
                                    .map((st) => (
                                      <button
                                        key={st.id}
                                        type="button"
                                        onClick={() => {
                                          setAddStudentPick((p) => ({ ...p, [grp.key]: String(st.id) }));
                                          setOpenAddPickerKey(null);
                                        }}
                                        className="block w-full px-2.5 py-1.5 text-left text-xs hover:bg-blue-50 hover:text-edua-navy dark:hover:bg-slate-800"
                                      >
                                        <div className="font-semibold">{st.nama_lengkap}</div>
                                        <div className="text-[10px] text-slate-400">
                                          {st.jenjang_kelas || '-'} • {st.program_minat || '-'}
                                          {st.nama_ortu ? ` • Ortu: ${st.nama_ortu}` : ''}
                                        </div>
                                      </button>
                                    ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Daftar Siswa di Dalam Grup Kelas (Expanded) */}
                        {isMulti && isOpen && (
                          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 divide-y divide-slate-200/60 dark:border-slate-800 dark:bg-slate-800/30 dark:divide-slate-700/60">
                            {grp.items.map((s, idx) => (
                              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-slate-500 border border-slate-200">
                                    {idx + 1}
                                  </span>
                                  <span className="font-bold text-slate-800 dark:text-slate-100">
                                    {s.nama_siswa || 'Siswa Umum'}
                                  </span>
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
                                    <Repeat className="h-3.5 w-3.5" />
                                  </button>
                                  <button onClick={() => handleDelete(s.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}

                            {/* Tambah Siswa Baru ke Grup Ini (Searchable Combobox) */}
                            <div className="space-y-2 pt-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenAddPickerKey((k) => (k === grp.key ? null : grp.key));
                                    setAddPickerQuery('');
                                  }}
                                  className="flex flex-1 min-w-[200px] items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs dark:border-slate-700 dark:bg-slate-900"
                                >
                                  <span className={addStudentPick[grp.key] ? 'font-semibold text-slate-800 dark:text-white' : 'text-slate-400'}>
                                    {siswa.find((st) => String(st.id) === addStudentPick[grp.key])?.nama_lengkap || '-- Cari & Pilih Siswa ke Grup Ini --'}
                                  </span>
                                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                                </button>
                                <button
                                  type="button"
                                  disabled={!addStudentPick[grp.key]}
                                  onClick={() => handleAddStudentToGroup(grp)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-40"
                                >
                                  <Plus className="h-3.5 w-3.5" /> Tambah Siswa
                                </button>
                              </div>
                              {openAddPickerKey === grp.key && (
                                <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                                  <div className="relative mb-1.5">
                                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                      type="text"
                                      autoFocus
                                      value={addPickerQuery}
                                      onChange={(e) => setAddPickerQuery(e.target.value)}
                                      placeholder="Ketik nama siswa..."
                                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                                    />
                                  </div>
                                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                                    {siswa
                                      .filter((st) => !grp.items.some((it) => it.siswa_id === st.id))
                                      .filter((st) => isStudentMatchMapel(st, String(grp.mapel_id)))
                                      .filter((st) => (st.nama_lengkap || '').toLowerCase().includes(addPickerQuery.trim().toLowerCase()))
                                      .map((st) => (
                                        <button
                                          key={st.id}
                                          type="button"
                                          onClick={() => {
                                            setAddStudentPick((p) => ({ ...p, [grp.key]: String(st.id) }));
                                            setOpenAddPickerKey(null);
                                          }}
                                          className="block w-full px-2.5 py-1.5 text-left text-xs hover:bg-blue-50 hover:text-edua-navy dark:hover:bg-slate-800"
                                        >
                                          <div className="font-semibold">{st.nama_lengkap}</div>
                                          <div className="text-[10px] text-slate-400">
                                            {st.jenjang_kelas || '-'} • {st.program_minat || '-'}
                                            {st.nama_ortu ? ` • Ortu: ${st.nama_ortu}` : ''}
                                          </div>
                                        </button>
                                      ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {/* Paginasi 10 Data */}
          {classGroups.length > PAGE_SIZE && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Sebelumnya
              </button>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Halaman <strong>{safePage}</strong> dari <strong>{totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                Berikutnya <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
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
