import React, { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Users, BookOpen, Wallet, X } from 'lucide-react';
import api from '@/services/api';

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export function AdminStudents() {
  const [tab, setTab] = useState<'siswa' | 'report' | 'tagihan'>('siswa');
  const [students, setStudents] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const [reportModal, setReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({
    siswa_id: '',
    mata_pelajaran: '',
    nama_tutor: '',
    tanggal: new Date().toISOString().slice(0, 10),
    skor: 85,
    kehadiran: 'Hadir',
    catatan: '',
  });

  const [billModal, setBillModal] = useState(false);
  const [billForm, setBillForm] = useState({
    siswa_id: '',
    judul_tagihan: 'SPP Paket Belajar',
    periode: 'Desember 2026',
    nominal: 650000,
    jatuh_tempo: '',
  });

  async function loadAll() {
    const res = await api.get('/admin/students');
    if (res.data?.success) {
      setStudents(res.data.data.students || []);
      setReports(res.data.data.reports || []);
      setBills(res.data.data.bills || []);
      if (res.data.data.students?.length > 0 && !reportForm.siswa_id) {
        setReportForm((p) => ({ ...p, siswa_id: String(res.data.data.students[0].id) }));
        setBillForm((p) => ({ ...p, siswa_id: String(res.data.data.students[0].id) }));
      }
    }
  }

  useEffect(() => {
    loadAll().catch(console.error);
  }, []);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/admin/students/reports', reportForm);
    setReportModal(false);
    setMsg('Laporan perkembangan siswa berhasil ditambahkan.');
    await loadAll();
  }

  async function submitBill(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/admin/students/bills', billForm);
    setBillModal(false);
    setMsg('Tagihan baru berhasil dibuat.');
    await loadAll();
  }

  async function setBillStatus(id: number, status: string) {
    await api.patch(`/admin/students/bills/${id}/status`, { status });
    setMsg('Status tagihan berhasil diperbarui.');
    await loadAll();
  }

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
        <strong>Mode Legacy (Deprecated):</strong> Data siswa, jadwal, tagihan, dan laporan belajar kini dikelola terpusat di{' '}
        <strong>EduA Management</strong> agar tidak terjadi double entry. Menu ini hanya dipertahankan untuk arsip akun lokal lama.
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Siswa, Report & Pembayaran
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola akun siswa terdaftar, input report belajar, dan verifikasi pembayaran SPP.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setReportModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="w-4 h-4" /> Report Belajar
          </button>
          <button
            type="button"
            onClick={() => setBillModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold edua-btn-primary"
          >
            <Plus className="w-4 h-4" /> Buat Tagihan
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {msg}
          </span>
          <button type="button" onClick={() => setMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
        {[
          { id: 'siswa', label: `Daftar Siswa (${students.length})`, icon: Users },
          { id: 'report', label: `Report Belajar (${reports.length})`, icon: BookOpen },
          { id: 'tagihan', label: `Tagihan & Bayar (${bills.length})`, icon: Wallet },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                tab === t.id ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'siswa' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="text-left px-5 py-3">Nama Siswa</th>
                <th className="text-left px-5 py-3">Email</th>
                <th className="text-left px-5 py-3">Jenjang</th>
                <th className="text-left px-5 py-3">WhatsApp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{s.nama_lengkap}</td>
                  <td className="px-5 py-3.5 text-slate-600">{s.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold">
                      {s.jenjang}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{s.telepon || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'report' ? (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900">{r.nama_siswa}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                    {r.mata_pelajaran}
                  </span>
                  <span className="text-xs font-bold text-blue-800">Skor: {r.skor}/100</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Tutor: {r.nama_tutor} · {new Date(r.tanggal).toLocaleDateString('id-ID')} · {r.kehadiran}
                </div>
                {r.catatan && <p className="text-xs text-slate-700 mt-1.5">{r.catatan}</p>}
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Hapus report ini?')) return;
                  await api.delete(`/admin/students/reports/${r.id}`);
                  await loadAll();
                }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {bills.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-4 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900">{b.nama_siswa}</span>
                  <span className="text-xs text-slate-500">— {b.judul_tagihan} ({b.periode})</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      b.status === 'lunas'
                        ? 'bg-emerald-50 text-emerald-700'
                        : b.status === 'menunggu_verifikasi'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {b.status === 'lunas'
                      ? 'Lunas'
                      : b.status === 'menunggu_verifikasi'
                      ? 'Perlu Verifikasi'
                      : 'Belum Bayar'}
                  </span>
                </div>
                <div className="text-base font-extrabold text-slate-900 mt-1">{formatRupiah(b.nominal)}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {b.bukti_url && (
                  <a
                    href={b.bukti_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    Bukti Transfer
                  </a>
                )}
                {b.status !== 'lunas' && (
                  <button
                    type="button"
                    onClick={() => setBillStatus(b.id, 'lunas')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    Tandai Lunas
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Hapus tagihan ini?')) return;
                    await api.delete(`/admin/students/bills/${b.id}`);
                    await loadAll();
                  }}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Report */}
      {reportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={submitReport} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Input Report Belajar</h3>
              <button type="button" onClick={() => setReportModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <select
              required
              value={reportForm.siswa_id}
              onChange={(e) => setReportForm({ ...reportForm, siswa_id: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.jenjang})</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Mata Pelajaran"
              value={reportForm.mata_pelajaran}
              onChange={(e) => setReportForm({ ...reportForm, mata_pelajaran: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Nama Tutor"
              value={reportForm.nama_tutor}
              onChange={(e) => setReportForm({ ...reportForm, nama_tutor: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="date"
                required
                value={reportForm.tanggal}
                onChange={(e) => setReportForm({ ...reportForm, tanggal: e.target.value })}
                className="px-2 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={reportForm.skor}
                onChange={(e) => setReportForm({ ...reportForm, skor: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <select
                value={reportForm.kehadiran}
                onChange={(e) => setReportForm({ ...reportForm, kehadiran: e.target.value })}
                className="px-2 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <option value="Hadir">Hadir</option>
                <option value="Izin">Izin</option>
                <option value="Alpa">Alpa</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Catatan perkembangan dari tutor..."
              value={reportForm.catatan}
              onChange={(e) => setReportForm({ ...reportForm, catatan: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold edua-btn-primary">
              Simpan Report
            </button>
          </form>
        </div>
      )}

      {/* Modal Buat Tagihan */}
      {billModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={submitBill} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Buat Tagihan Siswa</h3>
              <button type="button" onClick={() => setBillModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <select
              required
              value={billForm.siswa_id}
              onChange={(e) => setBillForm({ ...billForm, siswa_id: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.jenjang})</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Judul Tagihan"
              value={billForm.judul_tagihan}
              onChange={(e) => setBillForm({ ...billForm, judul_tagihan: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Periode (mis. Januari 2027)"
              value={billForm.periode}
              onChange={(e) => setBillForm({ ...billForm, periode: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                placeholder="Nominal"
                value={billForm.nominal}
                onChange={(e) => setBillForm({ ...billForm, nominal: Number(e.target.value) })}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <input
                type="date"
                value={billForm.jatuh_tempo}
                onChange={(e) => setBillForm({ ...billForm, jatuh_tempo: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold edua-btn-primary">
              Buat Tagihan
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminStudents;
