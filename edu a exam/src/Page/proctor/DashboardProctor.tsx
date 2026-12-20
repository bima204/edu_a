import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, Key, Activity, ShieldCheck, Camera, AlertTriangle, Trash2, RefreshCw, RotateCcw, CheckCircle2, X, Images } from 'lucide-react';
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';
import { SidebarProctor } from '../../components/common/SidebarProctor';
import { ProctorHeader } from '../../components/proctor/ProctorHeader';
import { CustomDropdown } from '../../components/common/CustomDropdown';
import api from '../../services/api';

export const DashboardProctor: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selectedSesiId, setSelectedSesiId] = useState<string>('');
  const [stats, setStats] = useState<any>({
    totalConnected: 0,
    activeSession: '-',
    sessionToken: '-',
    currentSection: '-',
    sebIntegrity: '100% Safe',
    averageScore: 0,
    totalAnomalies: 0,
    liveParticipants: [],
    allSessions: []
  });

  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [storageInfo, setStorageInfo] = useState<{ file_count: number; total_size_kb: number; retention_days: number }>({
    file_count: 0,
    total_size_kb: 0,
    retention_days: 3,
  });
  const [onlyAnomalies, setOnlyAnomalies] = useState(false);
  const [selectedSnapUserId, setSelectedSnapUserId] = useState<number | null>(null);

  const groupedSnapshots = useMemo(() => {
    const map = new Map<number, { pengguna_id: number; nama_lengkap: string; items: any[]; anomalyCount: number; latest: any }>();
    for (const snap of snapshots) {
      const uid = Number(snap.pengguna_id);
      const existing = map.get(uid);
      if (!existing) {
        map.set(uid, {
          pengguna_id: uid,
          nama_lengkap: snap.nama_lengkap || 'Peserta',
          items: [snap],
          anomalyCount: snap.is_anomaly ? 1 : 0,
          latest: snap,
        });
      } else {
        existing.items.push(snap);
        if (snap.is_anomaly) existing.anomalyCount += 1;
      }
    }
    return Array.from(map.values());
  }, [snapshots]);

  const activeSnapGroup = useMemo(
    () => groupedSnapshots.find((g) => g.pengguna_id === selectedSnapUserId) || null,
    [groupedSnapshots, selectedSnapUserId]
  );

  const fetchSnapshots = async (sesiFilter = selectedSesiId, anom = onlyAnomalies) => {
    try {
      const params = new URLSearchParams();
      if (sesiFilter) params.set('sesi_id', sesiFilter);
      if (anom) params.set('only_anomalies', '1');
      const res = await api.get(`/proctoring/snapshots?${params.toString()}`);
      setSnapshots(res.data?.snapshots || []);
      if (res.data?.storage) setStorageInfo(res.data.storage);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchSnapshots(selectedSesiId, onlyAnomalies);
    const snapInterval = setInterval(() => fetchSnapshots(selectedSesiId, onlyAnomalies), 8000);
    return () => clearInterval(snapInterval);
  }, [selectedSesiId, onlyAnomalies]);

  const mockChartData = [
    { time: '08:00', score: 400, anomalies: 0 },
    { time: '08:15', score: 450, anomalies: 1 },
    { time: '08:30', score: 480, anomalies: 0 },
    { time: '08:45', score: 510, anomalies: 2 },
    { time: '09:00', score: 490, anomalies: 0 },
    { time: '09:15', score: 530, anomalies: 0 },
    { time: '09:30', score: 550, anomalies: 1 },
  ];

  const proctorInfoStr = localStorage.getItem('proctor_info');
  const proctorInfo = proctorInfoStr ? JSON.parse(proctorInfoStr) : null;
  const proctorName = proctorInfo?.nama_lengkap || 'Pengawas';
  const firstName = proctorName.split(' ')[0];

  const fetchData = async (sesiId?: string, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const activeId = sesiId !== undefined ? sesiId : selectedSesiId;
      const url = activeId ? `/dashboard/stats?sesi_id=${activeId}` : '/dashboard/stats';
      const res = await api.get(url);
      setStats(res.data);
      if (!selectedSesiId && res.data.targetSessionId) {
        setSelectedSesiId(String(res.data.targetSessionId));
      }
    } catch (err) {
      console.error('[PROCTOR DASHBOARD ERROR]', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Polling cepat setiap 3 detik agar progress bar peserta langsung terupdate real-time
    const intervalId = setInterval(() => fetchData(undefined, true), 3000);
    return () => clearInterval(intervalId);
  }, [selectedSesiId]);

  return (
    <div className="h-screen overflow-hidden edua-page-bg p-4 md:p-6 font-sans text-slate-800 flex gap-6 box-border selection:bg-blue-600/20 relative">
      
      {/* Floating Pill Sidebar */}
      <SidebarProctor activePath="/proctor/dashboard" />

      {/* Main Area */}
      <div className="flex-1 flex flex-col gap-6 max-w-[1400px] mx-auto w-full overflow-hidden relative z-10">
        <ProctorHeader />
        
        <motion.main
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex-1 flex flex-col gap-6 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-6"
        >
          
          {/* Top Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Total Peserta */}
            <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium text-sm">Total Connected</span>
                <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center text-blue-700 shadow-sm border border-white/50">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-end justify-between mt-4">
                <span className="text-4xl font-semibold tracking-tight">{stats.totalConnected}</span>
                <div className="flex items-end gap-1 mb-1">
                  <div className="w-1.5 h-3 bg-slate-300 rounded-full"></div>
                  <div className="w-1.5 h-6 bg-slate-300 rounded-full"></div>
                  <div className="w-1.5 h-4 bg-slate-300 rounded-full"></div>
                  <div className="w-1.5 h-8 bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.4)]"></div>
                  <div className="w-1.5 h-5 bg-slate-200 rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Card 2: Mode Token & Akses */}
            <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium text-sm">Akses {stats.activeSession || 'Sesi'}</span>
                <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center text-blue-700 shadow-sm border border-white/50">
                  <Key className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-lg font-black text-blue-900">Token Acak Per Peserta</div>
              </div>
            </div>

            {/* Card 3: Current Section */}
            <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium text-sm">Current Section</span>
                <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center text-indigo-600 shadow-sm border border-white/50">
                  <Activity className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-semibold tracking-tight line-clamp-1">{stats.currentSection}</span>
              </div>
            </div>

            {/* Card 4: SEB Integrity */}
            <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium text-sm">SEB Integrity</span>
              </div>
              <div className="mt-4 flex flex-col">
                <span className="text-3xl font-semibold tracking-tight text-blue-700">{stats.sebIntegrity}</span>
                <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-blue-600 w-full rounded-full shadow-[0_0_8px_rgba(37,99,235,0.5)]"></div>
                </div>
              </div>
            </div>

          </div>

          {/* Secondary Grid (Middle Content) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Main Activity Chart Card */}
            <div className="lg:col-span-2 bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden">
              <div className="flex items-center justify-between mb-8 z-10">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-xl text-slate-800">Proctoring Monitor</span>
                  <span className="px-3 py-1 bg-white/60 text-blue-800 text-xs font-semibold rounded-full flex items-center gap-1.5 border border-white/60 shadow-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div> On track
                  </span>
                </div>
                <CustomDropdown
                  value={selectedSesiId}
                  onChange={(val) => {
                    const newId = String(val);
                    setSelectedSesiId(newId);
                    fetchData(newId);
                  }}
                  options={stats.allSessions?.map((s: any) => ({
                    value: String(s.id),
                    label: s.nama_sesi,
                    badge: `${s.total_peserta || 0} peserta`,
                    isLive: Boolean(s.status_aktif)
                  })) || []}
                  placeholder="Pilih Sesi..."
                />
              </div>

              <div className="flex gap-12 z-10">
                <div>
                  <p className="text-slate-500 text-sm font-medium mb-1">Average Score</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{stats.averageScore}</span>
                    <span className="text-xs font-bold text-slate-600 bg-white/60 px-2 py-1 rounded-full border border-white/50">All time</span>
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 text-sm font-medium mb-1">Total Anomalies</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{stats.totalAnomalies}</span>
                    <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2 py-1 rounded-full border border-blue-100">Safe</span>
                  </div>
                </div>
              </div>

              {/* Functional Area Chart */}
              <div className="absolute bottom-0 left-0 w-full h-32 opacity-70">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockChartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(4px)' }} 
                      labelStyle={{ color: '#64748b', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="score" stroke="#1E3A8A" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick Actions / Session Management Card */}
            <div className="bg-gradient-to-br from-[#1a3a8f] to-[#264fbe] rounded-[2rem] p-8 shadow-[0_12px_32px_-8px_rgba(27,56,137,0.42)] flex flex-col items-center justify-center text-center gap-3 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-xl -ml-8 -mb-8"></div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-inner z-10">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold z-10 leading-snug">Manajemen Sesi & Token</h3>
              <p className="text-xs text-blue-100 z-10">Rilis token baru atau aktifkan sesi ujian berikutnya.</p>
              <button 
                onClick={() => navigate('/proctor/tokens')}
                className="bg-white text-blue-800 hover:bg-slate-50 px-5 py-2.5 rounded-full font-bold text-sm transition-all w-full shadow-md z-10 mt-1 cursor-pointer"
              >
                Kelola Sesi & Token
              </button>
            </div>
          </div>

          {/* Data Table Section */}
          <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex-1">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-slate-800">Live Participants</h3>
                <span className="text-xs font-bold text-blue-800 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                  <span>{stats.activeSession}</span>
                </span>
              </div>
              <button 
                onClick={() => navigate('/proctor/peserta')}
                className="text-xs font-bold text-slate-600 bg-white/60 border border-white/50 px-4 py-1.5 rounded-full cursor-pointer hover:bg-white transition-colors shadow-sm"
              >
                Lihat Semua Peserta
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-500 text-sm font-bold border-b border-slate-200">
                    <th className="pb-4 px-2 uppercase tracking-wider text-xs">NIM</th>
                    <th className="pb-4 px-2 uppercase tracking-wider text-xs">Full Name</th>
                    <th className="pb-4 px-2 uppercase tracking-wider text-xs">Section</th>
                    <th className="pb-4 px-2 uppercase tracking-wider text-xs">Progress</th>
                    <th className="pb-4 px-2 text-right uppercase tracking-wider text-xs">Status</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700 font-medium text-sm">
                  {stats.liveParticipants && stats.liveParticipants.length > 0 ? (
                    stats.liveParticipants.map((p: any, idx: number) => (
                      <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-white/40 transition-colors">
                        <td className="py-4 px-2 font-mono text-slate-500">{p.nim}</td>
                        <td className="py-4 px-2 font-bold text-slate-800">{p.nama}</td>
                        <td className="py-4 px-2 text-slate-500">{p.section}</td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-3">
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                              <div 
                                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                style={{ width: `${(parseInt(p.progress.split('/')[0]) / parseInt(p.progress.split('/')[1])) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-bold text-slate-500">{p.progress}</span>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-right">
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Selesaikan ujian ${p.nama} sekarang dan hitung skor dari ${p.progress} jawaban?`)) return;
                                try {
                                  const res = await api.post('/system/force-finish', {
                                    nomorInduk: p.nim,
                                    sesiId: selectedSesiId || stats.targetSessionId,
                                  });
                                  alert(res.data?.message || `Skor ${p.nama} berhasil dihitung.`);
                                  fetchData(selectedSesiId);
                                } catch (err: any) {
                                  alert(err.response?.data?.message || 'Gagal menghitung skor peserta.');
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                              title="Hitung Skor & Selesaikan Ujian Peserta"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Hitung Skor
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const clearAns = window.confirm(
                                  `Klik OK untuk RESET UJIAN ${p.nama} dari awal (hapus ${p.progress} jawaban yang tertahan), atau Cancel untuk reset sesi login saja.`
                                );
                                try {
                                  const res = await api.post('/system/reset-session', {
                                    nomorInduk: p.nim,
                                    resetAnswers: clearAns,
                                  });
                                  alert(res.data?.message || `Sesi ${p.nama} berhasil direset.`);
                                  fetchData(selectedSesiId);
                                } catch {
                                  alert('Gagal mereset sesi.');
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
                              title="Reset Sesi Login / Ulang Ujian"
                            >
                              <RotateCcw className="w-3 h-3" /> Reset Sesi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                        <div className="bg-white/20 rounded-xl py-6 px-4 border border-white/30 max-w-md mx-auto">
                          No live participants currently connected.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pengawasan Kamera, Panorama & Layar (Retensi 3 Hari) */}
          <div className="bg-white/50 backdrop-blur-md border border-white/70 rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-blue-700" />
                  Bukti Pengawasan Online (Room Scan &amp; Snapshot)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Terkompres otomatis · Penyimpanan terpakai: <strong>{storageInfo.total_size_kb} KB</strong> ({storageInfo.file_count} file) · Auto-hapus setelah <strong>{storageInfo.retention_days} hari</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyAnomalies((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    onlyAnomalies
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white/70 text-slate-700 border-white'
                  }`}
                >
                  {onlyAnomalies ? 'Filter: Anomali Saja ✓' : 'Tampilkan Semua'}
                </button>
                <button
                  type="button"
                  onClick={() => fetchSnapshots(selectedSesiId, onlyAnomalies)}
                  className="p-2 rounded-full bg-white/70 hover:bg-white text-slate-600 border border-white cursor-pointer"
                  title="Refresh Snapshot"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Hapus semua foto pengawasan sekarang?')) return;
                    await api.post('/proctoring/cleanup', { all: true });
                    fetchSnapshots(selectedSesiId, onlyAnomalies);
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Kosongkan
                </button>
              </div>
            </div>

            {groupedSnapshots.length === 0 ? (
              <div className="bg-white/40 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                Belum ada snapshot pengawasan yang tersimpan pada filter ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedSnapshots.map((group) => {
                  const snap = group.latest;
                  return (
                    <button
                      type="button"
                      key={group.pengguna_id}
                      onClick={() => setSelectedSnapUserId(group.pengguna_id)}
                      className={`text-left rounded-2xl border bg-white/85 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col cursor-pointer group ${
                        group.anomalyCount > 0 ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200/80'
                      }`}
                    >
                      <div className="relative bg-slate-900 aspect-video overflow-hidden w-full">
                        <img src={snap.image_path} alt={snap.jenis} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[10px] font-bold inline-flex items-center gap-1">
                            <Images className="w-3 h-3" /> {group.items.length} Foto
                          </span>
                          {group.anomalyCount > 0 && (
                            <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                              {group.anomalyCount} Anomali
                            </span>
                          )}
                        </div>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-semibold">
                          Terbaru
                        </span>
                      </div>
                      <div className="p-3.5 space-y-1.5 text-xs w-full">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 truncate text-sm">{group.nama_lengkap}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                            snap.is_anomaly ? 'bg-rose-100 text-rose-700' : 'bg-blue-50 text-blue-700'
                          }`}>
                            {snap.jenis}
                          </span>
                        </div>
                        <div className={`text-[11px] truncate ${snap.is_anomaly ? 'font-semibold text-rose-700' : 'text-slate-500'}`}>
                          {snap.catatan || 'Normal'}
                        </div>
                        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                          <span>{new Date(snap.dibuat_pada).toLocaleString('id-ID')}</span>
                          <span className="font-bold text-blue-700 group-hover:underline">Lihat Riwayat →</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Modal Riwayat Foto Pengawasan Per Peserta */}
          {activeSnapGroup && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                onClick={() => setSelectedSnapUserId(null)}
                className="absolute inset-0 bg-slate-900/55 backdrop-blur-xs"
              />
              <div className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Riwayat Pengawasan: {activeSnapGroup.nama_lengkap}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Total {activeSnapGroup.items.length} bukti foto · {activeSnapGroup.anomalyCount} anomali terdeteksi (klik gambar untuk perbesar)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSnapUserId(null)}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeSnapGroup.items.map((snap) => (
                    <div
                      key={snap.id}
                      className={`rounded-2xl border bg-white overflow-hidden shadow-xs flex flex-col ${
                        snap.is_anomaly ? 'border-rose-300 ring-1 ring-rose-300' : 'border-slate-200'
                      }`}
                    >
                      <a href={snap.image_path} target="_blank" rel="noreferrer" className="block bg-slate-900 aspect-video overflow-hidden">
                        <img src={snap.image_path} alt={snap.jenis} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </a>
                      <div className="p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            snap.is_anomaly ? 'bg-rose-100 text-rose-700' : 'bg-blue-50 text-blue-700'
                          }`}>
                            {snap.jenis}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(snap.dibuat_pada).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        {snap.is_anomaly ? (
                          <div className="text-[11px] font-semibold text-rose-700 flex items-start gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{snap.catatan || 'Anomali terdeteksi'}</span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-600">{snap.catatan || 'Normal'}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </motion.main>
      </div>
    </div>
  );
};
