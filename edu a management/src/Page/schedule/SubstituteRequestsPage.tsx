import { useEffect, useState, type FormEvent } from 'react';
import { Repeat, Plus, CheckCircle2, AlertCircle, XCircle, ArrowRight } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface SubReq {
  id: number;
  sesi_id: number;
  nama_mapel: string;
  nama_siswa: string | null;
  waktu_mulai: string;
  nominal_honor: number;
  nama_tutor_asal: string;
  nama_tutor_pengganti: string | null;
  mode_bagi_honor: string;
  persen_pengganti: number;
  alasan: string;
  status: 'menunggu' | 'diterima' | 'ditolak' | 'selesai';
}

interface HonorSummary {
  id: number;
  nama_lengkap: string;
  status_kepegawaian: string;
  honor_rencana_awal: number;
  honor_aktual_setelah_pengganti: number;
  jumlah_sesi_aktual: number;
}

interface SesiRef {
  id: number;
  waktu_mulai: string;
  nominal_honor: number;
  nama_mapel: string;
  nama_siswa: string | null;
  nama_tutor_aktual: string;
  tutor_aktual_id: number;
}

interface TutorLeaveItem {
  id: number;
  tutor_id: number;
  nama_tutor: string;
  nip: string;
  sesi_id: number | null;
  tanggal_izin: string;
  jenis: string;
  alasan: string;
  status: 'menunggu' | 'disetujui' | 'ditolak';
  nama_mapel: string | null;
  nama_pengganti: string | null;
}

export function SubstituteRequestsPage() {
  const [requests, setRequests] = useState<SubReq[]>([]);
  const [tutorLeaves, setTutorLeaves] = useState<TutorLeaveItem[]>([]);
  const [leaveSubPick, setLeaveSubPick] = useState<Record<number, string>>({});
  const [activeLeaveId, setActiveLeaveId] = useState<number | null>(null);
  const [honorSummary, setHonorSummary] = useState<HonorSummary[]>([]);
  const [sesiRefs, setSesiRefs] = useState<SesiRef[]>([]);
  const [tutorRefs, setTutorRefs] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [form, setForm] = useState({
    sesi_id: '',
    tutor_pengganti_id: '',
    mode_bagi_honor: 'alih_penuh',
    persen_pengganti: '100',
    alasan: '',
  });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  };

  const load = async () => {
    try {
      const [res, leaveRes] = await Promise.all([
        api.get('/pengganti'),
        api.get('/admin/tutor-leaves').catch(() => ({ data: { leaves: [] } })),
      ]);
      setRequests(res.data.requests || []);
      setHonorSummary(res.data.honorSummary || []);
      setSesiRefs(res.data.refs?.sesi || []);
      setTutorRefs(res.data.refs?.tutor || []);
      setTutorLeaves(leaveRes.data?.leaves || []);
    } catch {
      notify('err', 'Gagal memuat data pengajuan pengganti.');
    }
  };

  const handleDecideLeave = async (leaveId: number, status: 'disetujui' | 'ditolak', tutorPenggantiId?: number | null) => {
    try {
      const res = await api.post(`/admin/tutor-leaves/${leaveId}/decide`, {
        status,
        tutor_pengganti_id: tutorPenggantiId ?? null,
      });
      notify('ok', res.data.message);
      setActiveLeaveId(null);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal memproses izin.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/pengganti', form);
      notify('ok', res.data.message);
      setForm({ sesi_id: '', tutor_pengganti_id: '', mode_bagi_honor: 'alih_penuh', persen_pengganti: '100', alasan: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengajukan pengganti.');
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const res = await api.post(`/pengganti/${id}/approve`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menyetujui pengalihan.');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await api.post(`/pengganti/${id}/reject`);
      notify('ok', 'Pengajuan ditolak.');
      load();
    } catch {
      notify('err', 'Gagal menolak pengajuan.');
    }
  };

  const selectedSession = sesiRefs.find((s) => String(s.id) === form.sesi_id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Repeat className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Penggantian Tutor & Realokasi Honor
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola pengajuan izin tutor dan pengalihan jadwal beserta hak honor sesi secara otomatis.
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

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="text-sm font-bold">Ajukan Tutor Pengganti (Manual)</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Pilih jadwal, tentukan tutor pengganti, dan atur pembagian honor sesi.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Sesi Kelas yang Digantikan *
            </label>
            <select
              required
              value={form.sesi_id}
              onChange={(e) => setForm({ ...form, sesi_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Sesi * --</option>
              {sesiRefs.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.id} {s.nama_mapel} • {s.nama_tutor_aktual} ({formatDateID(s.waktu_mulai)})
                </option>
              ))}
            </select>
          </div>

          {selectedSession && (
            <div className="space-y-1 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-[11px] dark:border-blue-900/40 dark:bg-blue-950/30">
              <div className="flex justify-between">
                <span className="text-slate-500">Tutor Asal:</span>
                <strong className="text-slate-800 dark:text-slate-100">{selectedSession.nama_tutor_aktual}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Siswa:</span>
                <strong className="text-slate-800 dark:text-slate-100">{selectedSession.nama_siswa || 'Kelas Kelompok'}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waktu:</span>
                <strong className="text-slate-800 dark:text-slate-100">
                  {formatDateID(selectedSession.waktu_mulai)} • {formatTime24(selectedSession.waktu_mulai)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Honor Sesi:</span>
                <strong className="font-mono text-edua-navy dark:text-blue-300">
                  {formatRupiah(selectedSession.nominal_honor)}
                </strong>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tutor Pengganti *
            </label>
            <select
              required
              value={form.tutor_pengganti_id}
              onChange={(e) => setForm({ ...form, tutor_pengganti_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Tutor Pengganti * --</option>
              {tutorRefs
                .filter((t) => !selectedSession || t.id !== selectedSession.tutor_aktual_id)
                .map((t) => (
                  <option key={t.id} value={t.id}>{t.nama_lengkap}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Skema Pembagian Honor
            </label>
            <select
              value={form.mode_bagi_honor}
              onChange={(e) =>
                setForm({
                  ...form,
                  mode_bagi_honor: e.target.value,
                  persen_pengganti: e.target.value === 'alih_penuh' ? '100' : form.persen_pengganti,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="alih_penuh">Alih Penuh (100% ke Tutor Pengganti)</option>
              <option value="persentase_kustom">Bagi Persentase (Kustom)</option>
            </select>
          </div>

          {form.mode_bagi_honor === 'persentase_kustom' && (
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Persentase Honor untuk Tutor Pengganti (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={form.persen_pengganti}
                onChange={(e) => setForm({ ...form, persen_pengganti: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
              />
              {selectedSession && (
                <div className="flex justify-between pt-1 text-[11px] text-slate-500">
                  <span>
                    Pengganti:{' '}
                    <strong className="text-emerald-700">
                      {formatRupiah(
                        Math.round(
                          (Number(selectedSession.nominal_honor || 0) *
                            Math.min(100, Math.max(1, Number(form.persen_pengganti || 100)))) /
                            100
                        )
                      )}
                    </strong>
                  </span>
                  <span>
                    Tutor Asal:{' '}
                    <strong>
                      {formatRupiah(
                        Math.max(
                          0,
                          Number(selectedSession.nominal_honor || 0) -
                            Math.round(
                              (Number(selectedSession.nominal_honor || 0) *
                                Math.min(100, Math.max(1, Number(form.persen_pengganti || 100)))) /
                                100
                            )
                        )
                      )}
                    </strong>
                  </span>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Alasan Penggantian *
            </label>
            <textarea
              required
              placeholder="Alasan penggantian (mis. Tutor A sakit / dinas luar) *"
              rows={2}
              value={form.alasan}
              onChange={(e) => setForm({ ...form, alasan: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Buat Pengajuan
          </button>
        </form>

        <div className="space-y-6 lg:col-span-2">
          {/* Pengajuan Sakit / Izin dari Portal Tutor */}
          {tutorLeaves.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-rose-200 bg-white dark:border-rose-900/40 dark:bg-slate-900">
              <div className="border-b border-rose-100 bg-rose-50/70 px-4 py-2.5 text-xs font-bold uppercase text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                Pengajuan Sakit / Izin dari Portal Tutor ({tutorLeaves.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {tutorLeaves.map((lv) => (
                  <div key={lv.id} className="space-y-2.5 px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            {lv.jenis}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (lv.status === 'disetujui' && !lv.nama_pengganti) {
                                setActiveLeaveId((prev) => (prev === lv.id ? null : lv.id));
                              }
                            }}
                            className={`font-bold text-slate-900 dark:text-white ${
                              lv.status === 'disetujui' && !lv.nama_pengganti ? 'underline decoration-dotted hover:text-edua-navy cursor-pointer' : ''
                            }`}
                          >
                            {lv.nama_tutor}
                          </button>
                          <span className="text-slate-400">({formatDateID(lv.tanggal_izin)})</span>
                        </div>
                        <div className="mt-0.5 text-slate-600 dark:text-slate-300">
                          Alasan: {lv.alasan}
                          {lv.nama_mapel ? ` • Sesi: ${lv.nama_mapel}` : ''}
                          {lv.nama_pengganti ? ` • Pengganti: ${lv.nama_pengganti}` : ''}
                        </div>
                      </div>

                      {lv.status === 'menunggu' ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDecideLeave(lv.id, 'disetujui')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Setujui Izin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideLeave(lv.id, 'ditolak')}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Tolak
                          </button>
                        </div>
                      ) : lv.status === 'disetujui' && !lv.nama_pengganti ? (
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                            Izin Disetujui
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (lv.sesi_id) {
                                setActiveLeaveId((prev) => (prev === lv.id ? null : lv.id));
                              } else {
                                const matchSesi = sesiRefs.find((s) => s.tutor_aktual_id === lv.tutor_id);
                                setForm((prev) => ({
                                  ...prev,
                                  sesi_id: matchSesi ? String(matchSesi.id) : prev.sesi_id,
                                  alasan: lv.alasan || prev.alasan,
                                }));
                                notify('ok', `Form pengganti disiapkan untuk ${lv.nama_tutor}. Pilih sesi & tutor pengganti di sebelah kiri.`);
                              }
                            }}
                            className="rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-edua-navy-dark"
                          >
                            {activeLeaveId === lv.id ? 'Tutup' : 'Substitusikan Tutor'}
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            lv.status === 'disetujui'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {lv.status === 'disetujui' ? 'Disetujui & Tersubstitusi' : lv.status}
                        </span>
                      )}
                    </div>

                    {activeLeaveId === lv.id && lv.status === 'disetujui' && lv.sesi_id && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 p-2.5 dark:border-blue-900/40 dark:bg-blue-950/30">
                        <span className="text-[11px] font-bold text-edua-navy dark:text-blue-200">
                          Pilih Tutor Pengganti untuk {lv.nama_tutor}:
                        </span>
                        <select
                          value={leaveSubPick[lv.id] || ''}
                          onChange={(e) => setLeaveSubPick({ ...leaveSubPick, [lv.id]: e.target.value })}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="">-- Pilih Tutor Pengganti --</option>
                          {tutorRefs
                            .filter((t) => t.id !== lv.tutor_id)
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.nama_lengkap}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          disabled={!leaveSubPick[lv.id]}
                          onClick={() => handleDecideLeave(lv.id, 'disetujui', Number(leaveSubPick[lv.id]))}
                          className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-40"
                        >
                          Simpan Substitusi
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daftar Pengajuan */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              Antrean Pengajuan Pengganti ({requests.length})
            </div>
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.length === 0 ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada pengajuan tutor pengganti.
                    </td>
                  </tr>
                ) : (
                  requests.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">
                          {r.nama_mapel}{' '}
                          <span className="font-mono text-xs text-slate-400">
                            • {formatDateID(r.waktu_mulai)} {formatTime24(r.waktu_mulai)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-edua-red">{r.nama_tutor_asal}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                          <span className="font-semibold text-emerald-700">{r.nama_tutor_pengganti || '-'}</span>
                          <span className="font-mono text-[11px] font-bold text-edua-navy">
                            ({formatRupiah(r.nominal_honor)})
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">Alasan: {r.alasan}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {r.status === 'menunggu' ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleApprove(r.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Setujui & Alihkan Honor
                            </button>
                            <button
                              onClick={() => handleReject(r.id)}
                              className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                              r.status === 'selesai' ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-red-soft text-edua-red'
                            }`}
                          >
                            {r.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Live Rekap Realokasi Honor */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              Live Rekap Honor Tutor (Sebelum vs Sesudah Pengalihan)
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-[11px] uppercase text-slate-400 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5">Tutor</th>
                  <th className="px-4 py-2.5">Honor Awal</th>
                  <th className="px-4 py-2.5">Honor Aktual</th>
                  <th className="px-4 py-2.5 text-right">Selisih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {honorSummary.map((h) => {
                  const diff = Number(h.honor_aktual_setelah_pengganti) - Number(h.honor_rencana_awal);
                  return (
                    <tr key={h.id}>
                      <td className="px-4 py-2.5 font-semibold">{h.nama_lengkap}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                        {formatRupiah(h.honor_rencana_awal)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">
                        {formatRupiah(h.honor_aktual_setelah_pengganti)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono text-xs font-bold ${
                          diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-edua-red' : 'text-slate-400'
                        }`}
                      >
                        {diff > 0 ? `+${formatRupiah(diff)}` : formatRupiah(diff)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
