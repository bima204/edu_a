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
  Sparkles,
  FileText,
  AlertCircle,
  Menu,
  Bell,
  BellRing,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import { ScheduleCalendar } from '@/components/common/ScheduleCalendar';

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
  const { umum } = data.settings;

  const [tab, setTab] = useState<'jadwal' | 'pengganti'>('jadwal');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tutor, setTutor] = useState<TutorInfo | null>(null);
  const [summary, setSummary] = useState({
    totalSesi: 0,
    selesaiCount: 0,
    terjadwalCount: 0,
    estimasiHonor: 0,
  });
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedScheduleDate, setSelectedScheduleDate] = useState<string | null>(null);
  const [substitutes, setSubstitutes] = useState<SubstituteItem[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [notifEnabled, setNotifEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('edua_tutor_schedule_notif') === '1';
    } catch {
      return false;
    }
  });
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingSchedules = schedules
    .filter((s) => s.status === 'terjadwal' && String(s.waktu_mulai || '').slice(0, 10) >= todayIso)
    .sort((a, b) => String(a.waktu_mulai || '').localeCompare(String(b.waktu_mulai || '')));
  const nextSchedule = upcomingSchedules[0] || null;

  useEffect(() => {
    if (!notifEnabled || notifPermission !== 'granted' || upcomingSchedules.length === 0) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    const tomorrowIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const dueSoon = upcomingSchedules.filter((s) => {
      const d = String(s.waktu_mulai || '').slice(0, 10);
      return d === todayIso || d === tomorrowIso;
    });
    if (dueSoon.length === 0) return;

    try {
      const cacheKey = 'edua_tutor_notified_schedule_keys';
      const sentMap: Record<string, boolean> = JSON.parse(localStorage.getItem(cacheKey) || '{}');
      for (const item of dueSoon.slice(0, 2)) {
        const key = `${item.id}_${todayIso}`;
        if (!sentMap[key]) {
          const isToday = String(item.waktu_mulai || '').slice(0, 10) === todayIso;
          new Notification(isToday ? 'Jadwal Mengajar Hari Ini — EduA' : 'Pengingat Jadwal Mengajar Besok — EduA', {
            body: `${item.nama_mapel}${item.nama_siswa ? ` (${item.nama_siswa})` : ''} • ${new Date(item.waktu_mulai).toLocaleString('id-ID', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}`,
          });
          sentMap[key] = true;
        }
      }
      localStorage.setItem(cacheKey, JSON.stringify(sentMap));
    } catch {
      // ignore storage / notification errors
    }
  }, [notifEnabled, notifPermission, schedules.length]);

  const handleToggleScheduleNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Browser Anda belum mendukung notifikasi web.');
      return;
    }
    if (notifEnabled) {
      setNotifEnabled(false);
      localStorage.setItem('edua_tutor_schedule_notif', '0');
      return;
    }
    let perm = Notification.permission;
    if (perm === 'default') {
      perm = await Notification.requestPermission();
    }
    setNotifPermission(perm);
    if (perm === 'granted') {
      setNotifEnabled(true);
      localStorage.setItem('edua_tutor_schedule_notif', '1');
      new Notification('Pengingat Jadwal Mengajar Aktif', {
        body: nextSchedule
          ? `Jadwal terdekat: ${nextSchedule.nama_mapel} (${new Date(nextSchedule.waktu_mulai).toLocaleString('id-ID', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })})`
          : 'Anda akan menerima notifikasi otomatis saat ada jadwal mengajar hari ini atau besok.',
      });
    } else {
      alert('Izin notifikasi ditolak browser. Aktifkan izin Notification di pengaturan situs browser Anda.');
    }
  };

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

  function openNewLeaveModal() {
    const firstScheduled = schedules.find((s) => s.status === 'terjadwal');
    setSubSesiId(firstScheduled ? String(firstScheduled.id) : '');
    setSubJenis('Sakit');
    setSubReason('');
    setSubOpen(true);
  }

  const tutorNavItems = [
    { id: 'jadwal', label: `Jadwal & Kalender (${schedules.length})`, icon: Calendar },
    { id: 'pengganti', label: `Izin & Sakit (${leaveRequests.length + substitutes.length})`, icon: Repeat },
  ] as const;

  const selectTutorTab = (id: 'jadwal' | 'pengganti') => {
    setTab(id);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-[#0b1220] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-white border-r border-slate-200/80 p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2 pt-1">
            <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-85">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/80 bg-blue-50/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#142d88]">
              Tutor
            </span>
          </div>

          <nav className="space-y-1">
            {tutorNavItems.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTutorTab(t.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#0f2167] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={openNewLeaveModal}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all"
            >
              <Repeat className="h-4 w-4 shrink-0" />
              <span>Ajukan Sakit / Izin</span>
            </button>
          </nav>
        </div>

        <div className="space-y-1.5 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={loadPortal}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Jadwal</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Keluar Portal</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white h-full p-4 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1">
                <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {tutorNavItems.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectTutorTab(t.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                        active ? 'bg-[#0f2167] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileSidebarOpen(false);
                    openNewLeaveModal();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Repeat className="h-4 w-4 shrink-0" />
                  <span>Ajukan Sakit / Izin</span>
                </button>
              </nav>
            </div>
            <div className="space-y-1.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Sticky Header */}
        <header className="lg:hidden sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
          <div className="flex h-14 w-full items-center justify-between px-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="p-2 -ml-1 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                aria-label="Buka Menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link to="/" className="inline-flex items-center">
                <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadPortal}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600"
                title="Refresh Jadwal"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </header>

      <main className="w-full flex-1 space-y-6 px-4 py-5 pb-24 sm:px-6 sm:py-7 lg:px-8 lg:pb-8">
        {/* Galaxy Hero Card on Minimalist White Page */}
        <section className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(65%_80%_at_90%_15%,rgba(59,130,246,0.28),transparent_60%),linear-gradient(145deg,#070f2e_0%,#0f2167_55%,#142d88_100%)] p-6 text-white shadow-[0_24px_60px_-28px_rgba(11,23,66,0.45)] sm:p-8">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-60 w-60 text-white/10"
            viewBox="0 0 240 240"
            fill="none"
          >
            <circle cx="120" cy="120" r="100" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 6" />
            <circle cx="120" cy="120" r="68" stroke="currentColor" strokeWidth="1" />
            <circle cx="188" cy="68" r="6" fill="#ffd66b" opacity="0.7" />
            <circle cx="48" cy="70" r="2" fill="#ffffff" opacity="0.7" />
            <circle cx="95" cy="36" r="1.5" fill="#ffd66b" opacity="0.8" />
          </svg>

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-sky-100 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#ffd66b]" />
                <span>{tutor?.cabang_nama || 'EduA Indonesia'}</span>
                <span className="text-white/40">•</span>
                <span className="font-mono text-white/90">NIP {tutor?.nip || '-'}</span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Halo, {tutor?.nama_lengkap || 'Tutor EduA'}
              </h1>
              <p className="max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                Jadwal mengajar dan jurnal perkembangan siswa Anda tersinkronisasi otomatis dengan EduA Management.
              </p>
            </div>

            <button
              type="button"
              onClick={openNewLeaveModal}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[linear-gradient(135deg,#e31e24,#b91c1c)] px-5 py-2.5 text-xs font-bold text-white shadow-[0_14px_28px_-12px_rgba(227,30,36,0.75)] transition hover:-translate-y-0.5 hover:brightness-110 lg:self-center"
            >
              <Repeat className="h-3.5 w-3.5" />
              <span>Ajukan Sakit / Izin</span>
            </button>
          </div>
        </section>

        {/* Leave Notifications */}
        {leaveRequests
          .filter((lv) => lv.status === 'disetujui' || lv.status === 'ditolak')
          .slice(0, 2)
          .map((lv) => (
            <div
              key={lv.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
                lv.status === 'disetujui'
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                  : 'border-rose-200 bg-rose-50/70 text-rose-900'
              }`}
            >
              {lv.status === 'disetujui' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <div>
                <div className="font-bold">
                  {lv.status === 'disetujui'
                    ? `Pengajuan ${lv.jenis} (${new Date(lv.tanggal_izin).toLocaleDateString('id-ID')}) telah DISETUJUI Admin`
                    : `Pengajuan ${lv.jenis} (${new Date(lv.tanggal_izin).toLocaleDateString('id-ID')}) DITOLAK Admin`}
                </div>
                <div className="mt-0.5 text-[11px] opacity-80">
                  {lv.nama_pengganti
                    ? `Tutor Pengganti: ${lv.nama_pengganti}`
                    : 'Admin yang mengatur jadwal pengganti.'}
                  {lv.catatan_admin ? ` • Catatan Admin: ${lv.catatan_admin}` : ''}
                </div>
              </div>
            </div>
          ))}

        {feedback && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-semibold text-emerald-800">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="rounded-lg p-1 hover:bg-emerald-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Pengingat Jadwal Mengajar (Notifikasi Web) */}
        <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200/80 text-slate-800 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0f2167] text-white flex items-center justify-center shrink-0">
              {notifEnabled && notifPermission === 'granted' ? (
                <BellRing className="w-4 h-4" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="font-extrabold text-slate-900">
                {nextSchedule
                  ? `Pengingat Mengajar Terdekat: ${nextSchedule.nama_mapel}`
                  : 'Pengingat Jadwal Mengajar (Notifikasi Web)'}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                {nextSchedule ? (
                  <>
                    <strong>
                      {new Date(nextSchedule.waktu_mulai).toLocaleString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </strong>
                    {nextSchedule.nama_siswa ? ` • Siswa: ${nextSchedule.nama_siswa}` : ''}
                    {nextSchedule.nama_lokasi ? ` • ${nextSchedule.nama_lokasi}` : ''}
                  </>
                ) : (
                  'Aktifkan notifikasi browser agar Anda otomatis diingatkan saat ada jadwal mengajar hari ini atau besok.'
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleScheduleNotif}
            className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
              notifEnabled && notifPermission === 'granted'
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-[#0f2167] text-white hover:bg-[#142d88]'
            }`}
          >
            {notifEnabled && notifPermission === 'granted'
              ? 'Notifikasi Jadwal Aktif ✓'
              : 'Aktifkan Notifikasi Web'}
          </button>
        </div>

        {/* Minimalist White Stat Cards */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_34px_-24px_rgba(15,33,103,0.16)] transition hover:border-blue-200">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-blue-50 text-[#142d88]">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[#0b1220]">{summary.terjadwalCount}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">Jadwal Mendatang</div>
          </div>

          <div className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_34px_-24px_rgba(15,33,103,0.16)] transition hover:border-emerald-200">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[#0b1220]">{summary.selesaiCount}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">Sesi Selesai</div>
          </div>

          <div className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_34px_-24px_rgba(15,33,103,0.16)] transition hover:border-indigo-200">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[#0b1220]">{summary.totalSesi}</div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">Total Semua Sesi</div>
          </div>

          <div className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_34px_-24px_rgba(15,33,103,0.16)] transition hover:border-amber-200">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div className="text-xl font-extrabold tracking-tight text-[#0b1220]">
              {formatRupiah(summary.estimasiHonor)}
            </div>
            <div className="mt-0.5 text-xs font-medium text-slate-500">Estimasi Honor Selesai</div>
          </div>
        </section>

        {/* Content List */}
        {loading ? (
          <div className="rounded-[24px] border border-slate-200/80 bg-white p-12 text-center text-sm text-slate-400">
            Memuat jadwal mengajar dari EduA Management...
          </div>
        ) : tab === 'jadwal' ? (
          <div className="space-y-3.5">
            <ScheduleCalendar
              dates={schedules.map((s) => String(s.waktu_mulai || '').slice(0, 10))}
              selectedDate={selectedScheduleDate}
              onSelectDate={setSelectedScheduleDate}
              totalCount={schedules.length}
            />
            {schedules.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-white p-10 text-center text-xs sm:text-sm text-slate-500">
                Belum ada jadwal kelas yang ditugaskan oleh Admin Management. Kalender di atas akan otomatis menandai tanggal mengajar begitu jadwal dibuat.
              </div>
            ) : (
              (() => {
                  const filteredSchedules = selectedScheduleDate
                    ? schedules.filter((s) => String(s.waktu_mulai || '').slice(0, 10) === selectedScheduleDate)
                    : schedules;
                  if (filteredSchedules.length === 0) {
                    return (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                        Tidak ada jadwal mengajar pada tanggal ini. Klik <strong>Semua</strong> untuk melihat seluruh jadwal.
                      </div>
                    );
                  }
                  return filteredSchedules.map((s) => (
                <article
                  key={s.id}
                  className="flex flex-col justify-between gap-4 rounded-[22px] border border-slate-200/85 bg-white p-5 shadow-[0_14px_34px_-26px_rgba(15,33,103,0.16)] transition hover:border-blue-200 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-extrabold tracking-tight text-[#0b1220]">
                        {s.nama_mapel}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${
                          s.status === 'selesai'
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.status === 'terjadwal'
                              ? 'bg-blue-50 text-[#142d88]'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-slate-600">
                      Siswa: <strong className="text-slate-900">{s.nama_siswa || 'Kelas Kelompok'}</strong>
                      {s.jenjang_kelas ? ` (${s.jenjang_kelas})` : ''}
                    </div>

                    <div className="flex flex-wrap items-center gap-3.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#142d88]" />
                        {new Date(s.waktu_mulai).toLocaleString('id-ID', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {s.nama_lokasi && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-amber-600" />
                          {s.nama_lokasi}
                        </span>
                      )}
                    </div>

                    {s.catatan && (
                      <div className="mt-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-600">
                        Catatan: {s.catatan}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setJournalSesi(s);
                        setJournalStatus(s.status === 'terjadwal' ? 'selesai' : s.status);
                        setJournalNote(s.catatan || '');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(150deg,#2f6bff,#142d88)] px-4 py-2 text-xs font-bold text-white shadow-[0_10px_20px_-10px_rgba(20,45,136,0.5)] transition hover:brightness-110"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Isi Jurnal</span>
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
                        className="rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50"
                      >
                        Izin / Sakit
                      </button>
                    )}
                  </div>
                </article>
              ));
                })()
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openNewLeaveModal}
                className="rounded-full bg-[linear-gradient(150deg,#2f6bff,#142d88)] px-4 py-2 text-xs font-bold text-white shadow-[0_10px_20px_-10px_rgba(20,45,136,0.5)] transition hover:brightness-110"
              >
                + Ajukan Sakit / Izin
              </button>
            </div>
            {leaveRequests.length === 0 && substitutes.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center text-sm text-slate-500">
                Belum ada riwayat pengajuan sakit atau izin.
              </div>
            ) : (
              <>
                {leaveRequests.map((lv) => (
                  <div
                    key={`lv-${lv.id}`}
                    className="flex flex-col justify-between gap-4 rounded-[22px] border border-slate-200/85 bg-white p-5 shadow-[0_14px_34px_-26px_rgba(15,33,103,0.16)] sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                          {lv.jenis}
                        </span>
                        <span className="text-sm font-bold text-[#0b1220]">
                          {new Date(lv.tanggal_izin).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="mt-1.5 text-xs text-slate-500">
                        Alasan: {lv.alasan}
                        {lv.nama_mapel ? ` • Sesi: ${lv.nama_mapel}` : ''}
                        {lv.nama_pengganti ? ` • Pengganti: ${lv.nama_pengganti}` : ''}
                        {lv.catatan_admin ? ` • Catatan Admin: ${lv.catatan_admin}` : ''}
                      </div>
                    </div>
                    <span
                      className={`self-start rounded-full px-3 py-1 text-xs font-bold uppercase sm:self-center ${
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
                    className="flex items-center justify-between gap-4 rounded-[22px] border border-slate-200/85 bg-white p-5 shadow-[0_14px_34px_-26px_rgba(15,33,103,0.16)]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0b1220]">{sub.nama_mapel}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        Alasan: {sub.alasan}
                        {sub.nama_pengganti ? ` • Pengganti: ${sub.nama_pengganti}` : ''}
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">
                      {sub.status}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-1.5 flex items-center justify-around">
        {tutorNavItems.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTutorTab(t.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-[#0f2167]' : 'text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.id === 'jadwal' ? 'Jadwal' : 'Izin & Sakit'}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={openNewLeaveModal}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold text-rose-600"
        >
          <Repeat className="h-4 w-4" />
          <span>Ajukan Izin</span>
        </button>
      </nav>

      {/* Modal Jurnal Mengajar */}
      {journalSesi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 text-[#0b1220] shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Isi Jurnal Mengajar</h3>
              <button
                type="button"
                onClick={() => setJournalSesi(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600">
              {journalSesi.nama_mapel} — {journalSesi.nama_siswa || 'Siswa'}
            </div>
            <form onSubmit={handleSubmitJournal} className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Status Sesi</label>
                <select
                  value={journalStatus}
                  onChange={(e) => setJournalStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#142d88]"
                >
                  <option value="selesai">Selesai (Hadir)</option>
                  <option value="tidak_hadir">Siswa Tidak Hadir</option>
                  <option value="izin">Izin</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Catatan Perkembangan (Tampil di Portal Orang Tua)
                </label>
                <textarea
                  rows={3}
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  placeholder="Tulis materi yang dipelajari & perkembangan siswa..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#142d88]"
                />
              </div>
              <button
                type="submit"
                disabled={savingJournal}
                className="w-full rounded-full bg-[linear-gradient(150deg,#2f6bff,#142d88)] py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {savingJournal ? 'Menyimpan...' : 'Simpan Jurnal'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ajukan Sakit / Izin */}
      {subOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 text-[#0b1220] shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Ajukan Sakit / Izin</h3>
              <button
                type="button"
                onClick={() => setSubOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Cukup kirim pengajuan izin di sini; Admin EduA Management yang akan menyetujui dan mencarikan tutor pengganti.
            </p>
            <form onSubmit={handleSubmitSubstitute} className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Tanggal Izin *</label>
                <input
                  type="date"
                  required
                  value={subTanggal}
                  onChange={(e) => setSubTanggal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#142d88]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Jadwal Terkait (Opsional)</label>
                <select
                  value={subSesiId}
                  onChange={(e) => setSubSesiId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#142d88]"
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
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Jenis Berhalangan</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Sakit', 'Izin', 'Keperluan Lain'] as const).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => setSubJenis(j)}
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                        subJenis === j
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Keterangan / Alasan *</label>
                <textarea
                  required
                  rows={3}
                  value={subReason}
                  onChange={(e) => setSubReason(e.target.value)}
                  placeholder="Misal: Sedang demam, mohon izin untuk hari ini..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#142d88]"
                />
              </div>
              <button
                type="submit"
                disabled={savingSub}
                className="w-full rounded-full bg-[linear-gradient(150deg,#2f6bff,#142d88)] py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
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
