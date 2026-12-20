import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  BookOpen,
  Repeat,
  Wallet,
  LogOut,
  CheckCircle2,
  Clock,
  MapPin,
  X,
  RefreshCw,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

interface TutorInfo {
  id: number;
  nip: string;
  nama_lengkap: string;
  email: string | null;
  telepon: string | null;
  cabang_nama: string | null;
  status_kepegawaian: string;
  tarif_per_sesi: number;
}

interface ScheduleItem {
  id: number;
  waktu_mulai: string;
  waktu_selesai: string;
  nama_lokasi: string | null;
  nominal_honor: number;
  status: string;
  catatan: string | null;
  nama_mapel: string;
  nama_siswa: string | null;
  jenjang_kelas: string | null;
  cabang_nama: string | null;
}

interface SubstituteItem {
  id: number;
  sesi_id: number;
  alasan: string;
  status: string;
  waktu_mulai: string;
  nama_mapel: string;
  nama_pengganti: string | null;
}

interface LeaveRequestItem {
  id: number;
  sesi_id: number | null;
  tanggal_izin: string;
  jenis: 'Sakit' | 'Izin' | 'Keperluan Lain';
  alasan: string;
  status: 'menunggu' | 'disetujui' | 'ditolak';
  catatan_admin: string | null;
  nama_mapel: string | null;
  nama_pengganti: string | null;
}

const formatRupiah = (n: number) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

export function TutorPortal() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema } = data.settings;

  const [tab, setTab] = useState<'jadwal' | 'pengganti'>('jadwal');
  const [tutor, setTutor] = useState<TutorInfo | null>(null);
  const [summary, setSummary] = useState({
    totalSesi: 0,
    selesaiCount: 0,
    terjadwalCount: 0,
    estimasiHonor: 0,
  });
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [substitutes, setSubstitutes] = useState<SubstituteItem[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Jurnal
  const [journalSesi, setJournalSesi] = useState<ScheduleItem | null>(null);
  const [journalStatus, setJournalStatus] = useState('selesai');
  const [journalNote, setJournalNote] = useState('');
  const [savingJournal, setSavingJournal] = useState(false);

  // Modal Pengajuan Sakit / Izin
  const [subOpen, setSubOpen] = useState(false);
  const [subSesiId, setSubSesiId] = useState('');
  const [subTanggal, setSubTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [subJenis, setSubJenis] = useState<'Sakit' | 'Izin' | 'Keperluan Lain'>('Sakit');
  const [subReason, setSubReason] = useState('');
  const [savingSub, setSavingSub] = useState(false);

  const loadPortal = async () => {
    setLoading(true);
    try {
      const res = await api.get('/management/portal/tutor');
      if (res.data?.success) {
        setTutor(res.data.tutor);
        setSummary(res.data.summary);
        setSchedules(res.data.schedules || []);
        setSubstitutes(res.data.substitutes || []);
        setLeaveRequests(res.data.leaveRequests || []);
      }
    } catch (err: any) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        navigate('/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
  }, []);

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    navigate('/login', { replace: true });
  }

  async function handleSubmitJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!journalSesi) return;
    setSavingJournal(true);
    try {
      const res = await api.post(`/management/portal/tutor/sessions/${journalSesi.id}/journal`, {
        status: journalStatus,
        catatan: journalNote,
      });
      setFeedback(res.data?.message || 'Jurnal mengajar disimpan.');
      setJournalSesi(null);
      await loadPortal();
    } catch (err: any) {
      setFeedback(err?.response?.data?.message || 'Gagal menyimpan jurnal.');
    } finally {
      setSavingJournal(false);
    }
  }

  async function handleSubmitSubstitute(e: React.FormEvent) {
    e.preventDefault();
    if (!subReason.trim()) return;
    setSavingSub(true);
    try {
      const res = await api.post('/management/portal/tutor/substitutes', {
        sesi_id: subSesiId ? Number(subSesiId) : null,
        tanggal_izin: subTanggal,
        jenis: subJenis,
        alasan: subReason.trim(),
      });
      setFeedback(res.data?.message || 'Pengajuan sakit/izin dikirim ke Admin.');
      setSubOpen(false);
      setSubSesiId('');
      setSubReason('');
      await loadPortal();
    } catch (err: any) {
      setFeedback(err?.response?.data?.message || 'Gagal mengirim pengajuan.');
    } finally {
      setSavingSub(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </Link>
            <span className="hidden sm:inline-flex text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              Portal Tutor
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadPortal}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
              title="Refresh Jadwal"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div
          className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 100%)` }}
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {tutor?.cabang_nama || 'EduA Indonesia'} • NIP: {tutor?.nip || '-'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Halo, {tutor?.nama_lengkap || 'Tutor EduA'}
              </h1>
              <p className="text-sm text-white/80 mt-1">
                Jadwal mengajar Anda otomatis tersinkronisasi dengan jadwal Admin EduA Management.
              </p>
            </div>
          </div>
        </div>

        {leaveRequests
          .filter((lv) => lv.status === 'disetujui' || lv.status === 'ditolak')
          .slice(0, 2)
          .map((lv) => (
            <div
              key={lv.id}
              className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
                lv.status === 'disetujui'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div>
                <div className="font-extrabold">
                  {lv.status === 'disetujui'
                    ? `Pemberitahuan: Pengajuan ${lv.jenis} (${new Date(lv.tanggal_izin).toLocaleDateString('id-ID')}) telah DISETUJUI Admin!`
                    : `Pemberitahuan: Pengajuan ${lv.jenis} (${new Date(lv.tanggal_izin).toLocaleDateString('id-ID')}) DITOLAK Admin.`}
                </div>
                <div className="mt-0.5 text-[11px] opacity-85">
                  {lv.nama_pengganti ? `Tutor Pengganti: ${lv.nama_pengganti}` : 'Admin yang mengatur jadwal pengganti.'}
                  {lv.catatan_admin ? ` • Catatan Admin: ${lv.catatan_admin}` : ''}
                </div>
              </div>
            </div>
          ))}

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Calendar className="w-5 h-5 text-blue-700 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.terjadwalCount}</div>
            <div className="text-xs text-slate-500 font-medium">Jadwal Mendatang</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.selesaiCount}</div>
            <div className="text-xs text-slate-500 font-medium">Sesi Selesai</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <BookOpen className="w-5 h-5 text-indigo-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.totalSesi}</div>
            <div className="text-xs text-slate-500 font-medium">Total Semua Sesi</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Wallet className="w-5 h-5 text-amber-600 mb-2" />
            <div className="text-xl font-extrabold text-slate-900">{formatRupiah(summary.estimasiHonor)}</div>
            <div className="text-xs text-slate-500 font-medium">Estimasi Honor Selesai</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
          {[
            { id: 'jadwal', label: `Jadwal Mengajar (${schedules.length})`, icon: Calendar },
            { id: 'pengganti', label: `Izin & Sakit (${leaveRequests.length + substitutes.length})`, icon: Repeat },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active ? 'text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                style={active ? { backgroundColor: tema.primaryDark } : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-400">
            Memuat jadwal mengajar dari Management...
          </div>
        ) : tab === 'jadwal' ? (
          <div className="space-y-3">
            {schedules.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada jadwal kelas yang ditugaskan oleh Admin Management.
              </div>
            ) : (
              schedules.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-extrabold text-slate-900">{s.nama_mapel}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          s.status === 'selesai'
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.status === 'terjadwal'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      Siswa: <strong>{s.nama_siswa || 'Kelas Kelompok'}</strong>
                      {s.jenjang_kelas ? ` (${s.jenjang_kelas})` : ''}
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(s.waktu_mulai).toLocaleString('id-ID', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {s.nama_lokasi && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {s.nama_lokasi}
                        </span>
                      )}
                    </div>
                    {s.catatan && (
                      <div className="mt-2 text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                        Catatan: {s.catatan}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setJournalSesi(s);
                        setJournalStatus(s.status === 'terjadwal' ? 'selesai' : s.status);
                        setJournalNote(s.catatan || '');
                      }}
                      className="px-4 py-2 rounded-full text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: tema.primaryDark }}
                    >
                      Isi Jurnal
                    </button>
                    {s.status === 'terjadwal' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSubSesiId(String(s.id));
                          setSubJenis('Sakit');
                          setSubReason('');
                          setSubOpen(true);
                        }}
                        className="px-4 py-2 rounded-full text-xs font-bold border border-rose-200 text-rose-700 hover:bg-rose-50"
                      >
                        Izin / Sakit (Cari Pengganti)
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const firstScheduled = schedules.find((s) => s.status === 'terjadwal');
                  setSubSesiId(firstScheduled ? String(firstScheduled.id) : '');
                  setSubJenis('Sakit');
                  setSubReason('');
                  setSubOpen(true);
                }}
                className="px-4 py-2 rounded-full text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: tema.primaryDark }}
              >
                + Ajukan Sakit / Izin
              </button>
            </div>
            {leaveRequests.length === 0 && substitutes.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada riwayat pengajuan sakit atau izin.
              </div>
            ) : (
              <>
                {leaveRequests.map((lv) => (
                  <div
                    key={`lv-${lv.id}`}
                    className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700">
                          {lv.jenis}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {new Date(lv.tanggal_izin).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Alasan: {lv.alasan}
                        {lv.nama_mapel ? ` • Sesi: ${lv.nama_mapel}` : ''}
                        {lv.nama_pengganti ? ` • Pengganti: ${lv.nama_pengganti}` : ''}
                        {lv.catatan_admin ? ` • Catatan Admin: ${lv.catatan_admin}` : ''}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase self-start sm:self-center ${
                        lv.status === 'disetujui'
                          ? 'bg-emerald-50 text-emerald-700'
                          : lv.status === 'ditolak'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {lv.status === 'disetujui'
                        ? 'Disetujui Admin'
                        : lv.status === 'ditolak'
                          ? 'Ditolak'
                          : 'Menunggu Admin'}
                    </span>
                  </div>
                ))}
                {substitutes.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">{sub.nama_mapel}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Alasan: {sub.alasan}
                      {sub.nama_pengganti ? ` • Pengganti: ${sub.nama_pengganti}` : ''}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-slate-100 text-slate-700">
                    {sub.status}
                  </span>
                </div>
              ))}
              </>
            )}
          </div>
        )}
      </main>

      {/* Modal Jurnal Mengajar */}
      {journalSesi && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Isi Jurnal Mengajar</h3>
              <button type="button" onClick={() => setJournalSesi(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-slate-500">
              {journalSesi.nama_mapel} — {journalSesi.nama_siswa || 'Siswa'}
            </div>
            <form onSubmit={handleSubmitJournal} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Sesi</label>
                <select
                  value={journalStatus}
                  onChange={(e) => setJournalStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                >
                  <option value="selesai">Selesai (Hadir)</option>
                  <option value="tidak_hadir">Siswa Tidak Hadir</option>
                  <option value="izin">Izin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Perkembangan (Tampil di Portal Orang Tua)
                </label>
                <textarea
                  rows={3}
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  placeholder="Tulis materi yang dipelajari & perkembangan siswa..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={savingJournal}
                className="w-full py-2.5 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: tema.primaryDark }}
              >
                {savingJournal ? 'Menyimpan...' : 'Simpan Jurnal'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajukan Sakit / Izin */}
      {subOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Ajukan Sakit / Izin</h3>
              <button type="button" onClick={() => setSubOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Cukup kirim pengajuan izin di sini; Admin EduA Management yang akan menyetujui dan mencarikan tutor pengganti.
            </p>
            <form onSubmit={handleSubmitSubstitute} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Izin *</label>
                <input
                  type="date"
                  required
                  value={subTanggal}
                  onChange={(e) => setSubTanggal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jadwal Terkait (Opsional)</label>
                <select
                  value={subSesiId}
                  onChange={(e) => setSubSesiId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                >
                  <option value="">-- Umum / Tidak terikat 1 sesi spesifik --</option>
                  {schedules
                    .filter((s) => s.status === 'terjadwal')
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama_mapel} — {s.nama_siswa || 'Siswa'} (
                        {new Date(s.waktu_mulai).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        )
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Berhalangan</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Sakit', 'Izin', 'Keperluan Lain'] as const).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => setSubJenis(j)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                        subJenis === j
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan / Alasan *</label>
                <textarea
                  required
                  rows={3}
                  value={subReason}
                  onChange={(e) => setSubReason(e.target.value)}
                  placeholder="Misal: Sedang demam, mohon izin untuk hari ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
                />
              </div>
              <button
                type="submit"
                disabled={savingSub}
                className="w-full py-2.5 rounded-full text-xs font-bold text-white disabled:opacity-60"
                style={{ backgroundColor: tema.primaryDark }}
              >
                {savingSub ? 'Mengirim...' : 'Kirim Izin ke Admin Management'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TutorPortal;
