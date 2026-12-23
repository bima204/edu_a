import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  TrendingUp,
  Calendar,
  Repeat,
  BookOpen,
  Wallet,
  Clock,
  MapPin,
  Megaphone,
  PartyPopper,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface UpcomingSession {
  id: number;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  tipe_kelas: string;
  lokasi: string;
  nama_lokasi: string | null;
  status: string;
  nama_mapel: string | null;
  nama_siswa: string | null;
  nama_tutor: string | null;
}

interface DashboardRes {
  kpis: {
    activeStudents: number;
    activeTutors: number;
    openLeads: number;
    todaySessions: number;
    pendingSubstitutes: number;
    activeSubjects: number;
    activePrograms: number;
    activeCoaAccounts: number;
    outstandingAmount: number;
    legacyStudents?: number;
    newStudents?: number;
    overSessionStudents?: number;
  };
  programs: Array<{ id: number; name: string; default_tutor_fee: number }>;
  upcomingSessions?: UpcomingSession[];
  monthScheduleDays?: Array<{ tanggal: string; total_sesi: number }>;
  upcomingHolidays?: Array<{
    id: number;
    tanggal: string;
    nama_libur: string;
    jenis: string;
    jam_acara: string | null;
    lokasi: string | null;
  }>;
  announcements?: Array<{
    id: number;
    judul: string;
    isi: string;
    audiens: string;
    tanggal: string;
  }>;
  cashflow: Array<{ bulan: string; pemasukan: number; beban: number }>;
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardRes | null>(null);
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  useEffect(() => {
    api
      .get<DashboardRes>('/dashboard/summary')
      .then((r) => setSummary(r.data))
      .catch(() => setSummary(null));
  }, []);

  const calendarMeta = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthLabel = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

    const sesiMap = new Map<string, number>();
    for (const d of summary?.monthScheduleDays || []) {
      sesiMap.set(d.tanggal, Number(d.total_sesi || 0));
    }
    const holidaySet = new Set<string>((summary?.upcomingHolidays || []).map((h) => h.tanggal));

    const cells: Array<{ day: number | null; dateStr: string; sesiCount: number; isHoliday: boolean }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, dateStr: `empty-${i}`, sesiCount: 0, isHoliday: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${monthPrefix}-${String(day).padStart(2, '0')}`;
      cells.push({
        day,
        dateStr,
        sesiCount: sesiMap.get(dateStr) || 0,
        isHoliday: holidaySet.has(dateStr),
      });
    }
    return { monthLabel, cells };
  }, [summary]);

  const filteredAgenda = useMemo(() => {
    const list = summary?.upcomingSessions || [];
    const exact = list.filter((s) => s.tanggal === selectedDate);
    return exact.length > 0 ? exact : list.slice(0, 6);
  }, [summary, selectedDate]);

  const kpis = summary?.kpis;
  const cards = [
    { label: 'Siswa Aktif', value: kpis?.activeStudents ?? 0, icon: Users, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Tutor Aktif', value: kpis?.activeTutors ?? 0, icon: UserCheck, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Leads Terbuka', value: kpis?.openLeads ?? 0, icon: TrendingUp, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Sesi Hari Ini', value: kpis?.todaySessions ?? 0, icon: Calendar, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Pengajuan Substitute', value: kpis?.pendingSubstitutes ?? 0, icon: Repeat, color: 'text-edua-red bg-edua-red-soft' },
    { label: 'Tunggakan Aktif', value: formatRupiah(kpis?.outstandingAmount ?? 0), icon: Wallet, color: 'text-amber-800 bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard <span className="text-edua-navy dark:text-blue-400">Edu</span>
            <span className="text-edua-red">A</span>
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Ringkasan operasional — {formatDateID(new Date())}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/schedule-board"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Calendar className="h-3.5 w-3.5 text-edua-navy" /> Jadwal &amp; Rombel
          </Link>
          <Link
            to="/communication"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Blast WA Ortu
          </Link>
          <Link
            to="/payroll"
            className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark"
          >
            <Wallet className="h-3.5 w-3.5" /> Payroll Otomatis
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-edua-navy/30 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`rounded-xl p-2 ${c.color} dark:bg-slate-800`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {c.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tanggalan Mini, Agenda Terdekat, & Event/Pengumuman */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 1. Kalender Mini Interaktif */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold capitalize">
              <Calendar className="h-4 w-4 text-edua-navy dark:text-blue-400" />
              {calendarMeta.monthLabel}
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">Klik tanggal</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 mb-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {calendarMeta.cells.map((cell) => {
              if (!cell.day) return <div key={cell.dateStr} />;
              const isToday = cell.dateStr === todayStr;
              const isSelected = cell.dateStr === selectedDate;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-xl font-semibold transition ${
                    isSelected
                      ? 'bg-edua-navy text-white shadow-xs'
                      : isToday
                      ? 'border border-edua-navy bg-edua-navy-soft text-edua-navy'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{cell.day}</span>
                  <div className="mt-0.5 flex gap-0.5">
                    {cell.sesiCount > 0 && (
                      <span
                        className={`size-1.5 rounded-full ${
                          isSelected ? 'bg-emerald-300' : 'bg-blue-600'
                        }`}
                      />
                    )}
                    {cell.isHoliday && <span className="size-1.5 rounded-full bg-edua-red" />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-blue-600" /> Ada kelas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-edua-red" /> Event / Libur
            </span>
          </div>
        </div>

        {/* 2. Agenda & Sesi Terdekat */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Clock className="h-4 w-4 text-edua-navy dark:text-blue-400" />
                Agenda Terdekat
              </h2>
              <p className="text-[11px] text-slate-500">
                Tanggal dipilih: <strong>{formatDateID(selectedDate)}</strong>
              </p>
            </div>
            <Link
              to="/schedule-board"
              className="inline-flex items-center gap-1 text-xs font-bold text-edua-navy hover:underline"
            >
              Semua <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {filteredAgenda.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                Belum ada agenda kelas terdekat.
              </div>
            ) : (
              filteredAgenda.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {s.nama_mapel || 'English Course'} · {s.nama_siswa || 'Rombel'}
                    </span>
                    <span className="shrink-0 rounded-full bg-edua-navy-soft px-2 py-0.5 text-[10px] font-bold text-edua-navy">
                      {s.tipe_kelas}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {formatDateID(s.tanggal)} {s.jam_mulai}–{s.jam_selesai}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin className="h-3 w-3" />
                      {s.lokasi === 'DI_RUMAH_SISWA' ? 'Rumah Siswa' : s.nama_lokasi || 'Cabang'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">Tutor: {s.nama_tutor || '-'}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 3. Cohort Siswa, Event Libur & Pengumuman */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Ringkasan Cohort &amp; Over-Session
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-amber-50 p-2.5">
                <div className="font-mono text-lg font-extrabold text-amber-800">
                  {kpis?.legacyStudents ?? 0}
                </div>
                <div className="text-[10px] font-bold text-amber-700">Siswa Lama</div>
              </div>
              <div className="rounded-xl bg-blue-50 p-2.5">
                <div className="font-mono text-lg font-extrabold text-blue-800">
                  {kpis?.newStudents ?? 0}
                </div>
                <div className="text-[10px] font-bold text-blue-700">Siswa Baru</div>
              </div>
              <div className="rounded-xl bg-edua-red-soft p-2.5">
                <div className="font-mono text-lg font-extrabold text-edua-red">
                  {kpis?.overSessionStudents ?? 0}
                </div>
                <div className="text-[10px] font-bold text-edua-red">Extra Sesi</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <PartyPopper className="h-4 w-4 text-edua-red" />
              Event &amp; Pengumuman Bulan Ini
            </h2>
            <div className="space-y-2 text-xs">
              {(summary?.upcomingHolidays || []).map((h) => (
                <div key={h.id} className="rounded-xl border border-red-100 bg-red-50/60 px-3 py-2">
                  <div className="font-bold text-slate-900">{h.nama_libur}</div>
                  <div className="text-[11px] text-slate-600">
                    {formatDateID(h.tanggal)} {h.jam_acara ? `• ${h.jam_acara}` : ''} {h.lokasi ? `• ${h.lokasi}` : ''}
                  </div>
                </div>
              ))}
              {(summary?.announcements || []).map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <Megaphone className="h-3.5 w-3.5 text-edua-navy" />
                    {a.judul}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{a.isi}</div>
                </div>
              ))}
              {(summary?.upcomingHolidays || []).length === 0 && (summary?.announcements || []).length === 0 && (
                <div className="text-xs text-slate-400">Belum ada event atau pengumuman bulan ini.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tren Arus Kas & Program Belajar */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Tren Arus Kas</h2>
              <p className="text-xs text-slate-500">Perbandingan pemasukan dan beban 6 bulan terakhir</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Real-Time
            </span>
          </div>
          <div className="h-64 w-full">
            {(summary?.cashflow ?? []).length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 dark:border-slate-700">
                Belum ada transaksi jurnal. Catat pembayaran di menu Tagihan atau posting jurnal manual untuk melihat grafik arus kas real-time!
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.cashflow ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Number(v) / 1000000}jt`} />
                  <Tooltip cursor={false} formatter={(val) => formatRupiah(Number(val))} />
                  <Bar dataKey="pemasukan" name="Pemasukan" fill="#203989" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="beban" name="Beban" fill="#E41A2C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-edua-navy dark:text-blue-400" />
            <h2 className="text-base font-bold">Program Belajar</h2>
          </div>
          <div className="space-y-2.5">
            {(summary?.programs ?? []).length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada program belajar yang tersedia.</p>
            ) : (
              summary?.programs.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <span className="text-sm font-semibold">{p.name}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-edua-navy dark:text-blue-300">
                    {formatRupiah(p.default_tutor_fee)}/sesi
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
