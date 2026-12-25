import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CreditCard, Plus, CheckCircle2, AlertCircle, Banknote, Image as ImageIcon, ExternalLink, X, Search } from 'lucide-react';
import { api } from '@/services/api';
import { RupiahInput } from '@/components/RupiahInput';
import { PaginationBar } from '@/components/PaginationBar';
import { formatDateID, formatRupiah } from '@/lib/format';

interface Tagihan {
  id: number;
  nomor_tagihan: string;
  nama_siswa: string;
  nis: string;
  total_tagihan: number;
  total_dibayar: number;
  jatuh_tempo: string;
  status: 'belum_lunas' | 'sebagian' | 'lunas' | 'kadaluarsa' | 'batal';
  latest_pembayaran_id?: number | null;
  latest_url_bukti?: string | null;
  latest_pembayaran_status?: string | null;
  latest_pembayaran_nominal?: number | null;
  latest_diverifikasi_oleh?: number | null;
}

interface SiswaRef { id: number; nis: string; nama_lengkap: string; }

interface PembayaranRow {
  id: number;
  tagihan_id: number;
  nomor_tagihan: string;
  nama_siswa: string;
  metode: string;
  nominal: number;
  referensi_gateway: string | null;
  url_bukti: string | null;
  diverifikasi_oleh?: number | null;
  status: string;
  dibayar_pada: string;
}

const STATUS_BADGE: Record<Tagihan['status'], string> = {
  belum_lunas: 'bg-edua-red-soft text-edua-red',
  sebagian: 'bg-amber-50 text-amber-800',
  lunas: 'bg-emerald-50 text-emerald-700',
  kadaluarsa: 'bg-slate-100 text-slate-500',
  batal: 'bg-slate-100 text-slate-500',
};

export function BillingPage() {
  const [rows, setRows] = useState<Tagihan[]>([]);
  const [billSearch, setBillSearch] = useState('');
  const [billStatus, setBillStatus] = useState('');
  const [billPage, setBillPage] = useState(1);
  const [pembayaran, setPembayaran] = useState<PembayaranRow[]>([]);
  const [payPage, setPayPage] = useState(1);
  const [previewProof, setPreviewProof] = useState<PembayaranRow | null>(null);
  const [siswa, setSiswa] = useState<SiswaRef[]>([]);
  const [paying, setPaying] = useState<Tagihan | null>(null);
  const [payForm, setPayForm] = useState({ nominal: '', metode: 'tunai' });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({ siswa_id: '', total_tagihan: '500000', jatuh_tempo: nextMonth });
  const [genMonth, setGenMonth] = useState(new Date().toISOString().slice(0, 7));
  const [genExtraTarget, setGenExtraTarget] = useState<'CURRENT' | 'NEXT'>('CURRENT');
  const [generating, setGenerating] = useState(false);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = async () => {
    try {
      const res = await api.get('/keuangan/tagihan');
      setRows(res.data.tagihan || []);
      setPembayaran(res.data.pembayaran || []);
      setSiswa(res.data.refs?.siswa || []);
    } catch {
      notify('err', 'Gagal memuat data tagihan.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredBills = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    return rows.filter((t) => {
      if (billStatus && t.status !== billStatus) return false;
      if (!q) return true;
      return (
        (t.nama_siswa || '').toLowerCase().includes(q) ||
        (t.nomor_tagihan || '').toLowerCase().includes(q)
      );
    });
  }, [rows, billSearch, billStatus]);

  const pagedBills = useMemo(
    () => filteredBills.slice((billPage - 1) * 10, billPage * 10),
    [filteredBills, billPage]
  );

  const pagedPayments = useMemo(
    () => pembayaran.slice((payPage - 1) * 10, payPage * 10),
    [pembayaran, payPage]
  );

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/keuangan/tagihan', {
        siswa_id: Number(form.siswa_id),
        total_tagihan: Number(form.total_tagihan),
        jatuh_tempo: form.jatuh_tempo,
      });
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal membuat tagihan.');
    }
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!paying) return;
    try {
      const res = await api.post(`/keuangan/tagihan/${paying.id}/bayar`, {
        nominal: Number(payForm.nominal),
        metode: payForm.metode,
      });
      notify('ok', res.data.message);
      setPaying(null);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mencatat pembayaran.');
    }
  };

  const handleVerifyPayment = async (pembayaranId: number) => {
    try {
      const res = await api.post(`/keuangan/pembayaran/${pembayaranId}/verify`);
      notify('ok', res.data.message);
      setPreviewProof(null);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal memverifikasi pembayaran.');
    }
  };

  const handleGenerateMonthly = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/billing/generate-monthly', {
        periode_bulan: genMonth,
        target_extra: genExtraTarget,
      });
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal generate tagihan bulanan.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <CreditCard className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Tagihan & Pembayaran
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Setiap pembayaran otomatis menerbitkan <strong>Jurnal Double-Entry Seimbang</strong> (Kas/Bank/Gateway ↔ Pendapatan Jasa Bimbel)!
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

      {/* Generator Tagihan Bulanan & Over-Session Charge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-edua-navy/20 bg-edua-navy-soft/50 p-4">
        <div>
          <div className="text-sm font-extrabold text-edua-navy">Hitung Tagihan Bulanan &amp; Kelebihan Sesi (Over-Session Charge)</div>
          <div className="text-xs text-slate-600">
            Rumus otomatis: jika <code>total_hadir &gt; kuota_paket</code> (mis. 9x dari paket 8x), selisihnya dikali tarif extra di Master Tarif.
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={genMonth}
            onChange={(e) => setGenMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none"
          />
          <select
            value={genExtraTarget}
            onChange={(e) => setGenExtraTarget(e.target.value as 'CURRENT' | 'NEXT')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none"
          >
            <option value="CURRENT">Extra Charge Masuk Bulan Ini</option>
            <option value="NEXT">Extra Charge Dicatat untuk Bulan Depan</option>
          </select>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateMonthly}
            className="rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-50"
          >
            {generating ? 'Menghitung...' : 'Generate Draf Tagihan'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Buat Tagihan Baru</h2>
          <select
            required
            value={form.siswa_id}
            onChange={(e) => setForm({ ...form, siswa_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Siswa * --</option>
            {siswa.map((s) => (
              <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.nis})</option>
            ))}
          </select>
          <RupiahInput
            required
            placeholder="Nominal Tagihan (Rp)"
            value={form.total_tagihan}
            onValueChange={(v) => setForm({ ...form, total_tagihan: v })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="date"
            required
            value={form.jatuh_tempo}
            onChange={(e) => setForm({ ...form, jatuh_tempo: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Terbitkan Tagihan
          </button>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={billSearch}
                onChange={(e) => {
                  setBillSearch(e.target.value);
                  setBillPage(1);
                }}
                placeholder="Cari siswa atau nomor tagihan..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <select
              value={billStatus}
              onChange={(e) => {
                setBillStatus(e.target.value);
                setBillPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Semua Status</option>
              <option value="belum_lunas">Belum Lunas</option>
              <option value="sebagian">Sebagian</option>
              <option value="lunas">Lunas</option>
            </select>
          </div>
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Tagihan</th>
                <th className="px-4 py-3">Total / Dibayar</th>
                <th className="px-4 py-3">Jatuh Tempo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pagedBills.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                    Belum ada tagihan. Buat tagihan pertama lalu klik <strong>Bayar</strong> untuk melihat Auto-Jurnal!
                  </td>
                </tr>
              ) : (
                pagedBills.map((t) => {
                  const sisa = Number(t.total_tagihan) - Number(t.total_dibayar);
                  return (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{t.nama_siswa}</div>
                        <div className="font-mono text-[11px] text-slate-400">{t.nomor_tagihan}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        <div className="font-bold">{formatRupiah(t.total_tagihan)}</div>
                        <div className="text-[11px] text-emerald-700">Masuk: {formatRupiah(t.total_dibayar)}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{formatDateID(t.jatuh_tempo)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_BADGE[t.status]}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {t.latest_url_bukti && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewProof({
                                  id: Number(t.latest_pembayaran_id || 0),
                                  tagihan_id: t.id,
                                  nomor_tagihan: t.nomor_tagihan,
                                  nama_siswa: t.nama_siswa,
                                  metode: 'transfer_manual',
                                  nominal: Number(t.latest_pembayaran_nominal || t.total_tagihan),
                                  referensi_gateway: null,
                                  url_bukti: t.latest_url_bukti || null,
                                  diverifikasi_oleh: t.latest_diverifikasi_oleh ?? null,
                                  status: t.latest_pembayaran_status || 'menunggu',
                                  dibayar_pada: t.jatuh_tempo,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-edua-navy hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300"
                            >
                              <ImageIcon className="h-3.5 w-3.5" /> Bukti TF
                            </button>
                          )}
                          {t.latest_url_bukti &&
                            t.latest_pembayaran_id &&
                            (t.latest_pembayaran_status === 'menunggu' || !t.latest_diverifikasi_oleh) && (
                              <button
                                type="button"
                                onClick={() => handleVerifyPayment(t.latest_pembayaran_id!)}
                                className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-2.5 py-1 text-[11px] font-bold text-white hover:bg-edua-navy-dark"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Verifikasi
                              </button>
                            )}
                          {sisa > 0 && (
                            <button
                              onClick={() => {
                                setPaying(t);
                                setPayForm({ nominal: String(sisa), metode: 'transfer_manual' });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <Banknote className="h-3.5 w-3.5" /> Bayar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
          <PaginationBar page={billPage} totalItems={filteredBills.length} onPageChange={setBillPage} label="tagihan" />
        </div>
      </div>

      {/* Riwayat Pembayaran & Bukti Transfer */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Riwayat Pembayaran &amp; Bukti Transfer</h2>
          <p className="text-xs text-slate-500">Klik tombol Lihat Bukti TF untuk memeriksa foto bukti transfer dari siswa/orang tua.</p>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Siswa / Tagihan</th>
              <th className="px-4 py-3">Metode</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3 text-right">Bukti Transfer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {pagedPayments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">
                  Belum ada riwayat pembayaran tercatat.
                </td>
              </tr>
            ) : (
              pagedPayments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{p.nama_siswa}</div>
                    <div className="font-mono text-[11px] text-slate-400">{p.nomor_tagihan}</div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase font-semibold text-slate-600 dark:text-slate-300">
                    {p.metode.replace(/_/g, ' ')}
                    {p.referensi_gateway && (
                      <div className="font-mono text-[10px] font-normal text-slate-400">{p.referensi_gateway}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {formatRupiah(Number(p.nominal || 0))}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {formatDateID(p.dibayar_pada)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {p.url_bukti ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewProof(p)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-edua-navy hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300"
                          >
                            <ImageIcon className="h-3.5 w-3.5" /> Lihat Bukti TF
                          </button>
                          {(p.status === 'menunggu' || !p.diverifikasi_oleh) ? (
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(p.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-edua-navy px-2.5 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Verifikasi
                            </button>
                          ) : (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              Sah
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-400">Manual / Tanpa lampiran</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <PaginationBar page={payPage} totalItems={pembayaran.length} onPageChange={setPayPage} label="pembayaran" />
      </div>

      {/* Modal Preview Bukti Transfer */}
      {previewProof && previewProof.url_bukti && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Bukti Transfer — {previewProof.nama_siswa}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewProof.nomor_tagihan} · {formatRupiah(Number(previewProof.nominal || 0))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-4 flex items-center justify-center rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <img
                src={previewProof.url_bukti}
                alt={`Bukti Transfer ${previewProof.nama_siswa}`}
                className="max-h-[60vh] w-auto rounded-lg object-contain"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              {previewProof.id > 0 &&
                (previewProof.status === 'menunggu' || !previewProof.diverifikasi_oleh) && (
                  <button
                    type="button"
                    onClick={() => handleVerifyPayment(previewProof.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verifikasi Sah &amp; Lunaskan
                  </button>
                )}
              <a
                href={previewProof.url_bukti}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka di Tab Baru
              </a>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bayar */}
      {paying && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
          <form
            onSubmit={handlePay}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="text-base font-extrabold">Catat Pembayaran + Auto-Jurnal</h3>
            <p className="text-xs text-slate-500">
              {paying.nomor_tagihan} — <strong>{paying.nama_siswa}</strong> (Sisa:{' '}
              <span className="font-mono font-bold text-edua-red">
                {formatRupiah(Number(paying.total_tagihan) - Number(paying.total_dibayar))}
              </span>
              )
            </p>
            <RupiahInput
              required
              value={payForm.nominal}
              onValueChange={(v) => setPayForm({ ...payForm, nominal: v })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={payForm.metode}
              onChange={(e) => setPayForm({ ...payForm, metode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="tunai">Kas Tunai (Debet 1-10101)</option>
              <option value="transfer_manual">Transfer Bank BCA (Debet 1-10102)</option>
              <option value="qris_dinamis">QRIS Dinamis / Gateway (Debet 1-10103)</option>
              <option value="virtual_account">Virtual Account / Gateway (Debet 1-10103)</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPaying(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Batal
              </button>
              <button className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                Simpan & Posting Jurnal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
