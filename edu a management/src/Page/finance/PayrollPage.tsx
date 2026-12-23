import { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, AlertCircle, Banknote, Download, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '@/services/api';
import { formatRupiah } from '@/lib/format';

interface AutoPayrollItem {
  tutor_id: number;
  nip: string;
  nama_lengkap: string;
  tutor_cohort: 'LEGACY' | 'NEW';
  frekuensi_mingguan: number;
  reguler: {
    sd: number;
    smp: number;
    sma: number;
    subtotal_sd: number;
    subtotal_smp: number;
    subtotal_sma: number;
    total: number;
  };
  private: {
    lama_sesi: number;
    baru_sesi: number;
    subtotal_lama: number;
    subtotal_baru: number;
    total: number;
  };
  transport: {
    kunjungan_rumah: number;
    total: number;
  };
  penyesuaian_substitute: number;
  take_home_pay: number;
}

interface PayrollRateRow {
  id: number;
  nama_rate: string;
  tutor_cohort: 'LEGACY' | 'NEW';
  tipe_kelas: 'REGULER' | 'PRIVATE';
  jenjang: 'SD' | 'SMP' | 'SMA' | 'UMUM';
  basis_kuota_siswa: number;
  frekuensi_mingguan: number;
  tarif_dasar: number;
  tarif_private_sesi: number;
  transport_fee_default: number;
}

interface PayrollRow {
  id: number;
  nip: string;
  nama_lengkap: string;
  status_kepegawaian: string;
  jumlah_sesi: number;
  total_honor: number;
  sesi_pengganti_diambil: number;
  kode_akun_beban: string;
  nama_akun_beban: string;
  sudah_dibayar?: boolean;
  ref_jurnal?: string | null;
}

export function PayrollPage() {
  const [bulan, setBulan] = useState(new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState<PayrollRow[]>([]);
  const [autoRecap, setAutoRecap] = useState<AutoPayrollItem[]>([]);
  const [rates, setRates] = useState<PayrollRateRow[]>([]);
  const [tab, setTab] = useState<'auto' | 'rates' | 'legacy'>('auto');
  const [savingRateId, setSavingRateId] = useState<number | null>(null);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = async (m = bulan) => {
    try {
      const [res, autoRes, rateRes] = await Promise.all([
        api.get('/keuangan/payroll', { params: { bulan: m } }),
        api.get('/payroll/auto-recap', { params: { bulan: m } }).catch(() => ({ data: { recap: [] } })),
        api.get('/payroll-rates').catch(() => ({ data: { rates: [] } })),
      ]);
      setRows(res.data.payroll || []);
      setAutoRecap(autoRes.data?.recap || []);
      setRates(rateRes.data?.rates || []);
    } catch {
      notify('err', 'Gagal memuat rekap payroll.');
    }
  };

  const handleSaveRate = async (r: PayrollRateRow) => {
    setSavingRateId(r.id);
    try {
      const res = await api.put(`/payroll-rates/${r.id}`, r);
      notify('ok', res.data.message);
      load(bulan);
    } catch {
      notify('err', 'Gagal menyimpan master rate payroll.');
    } finally {
      setSavingRateId(null);
    }
  };

  const openPrintSlipWindow = (items: AutoPayrollItem[]) => {
    if (items.length === 0) {
      notify('err', 'Belum ada data rekap payroll untuk dicetak.');
      return;
    }
    const win = window.open('', '_blank', 'width=860,height=920');
    if (!win) {
      notify('err', 'Pop-up diblokir browser. Izinkan pop-up untuk mencetak slip gaji.');
      return;
    }

    const slipsHtml = items
      .map(
        (r, idx) => `
      <div class="slip" style="${idx < items.length - 1 ? 'page-break-after: always;' : ''}">
        <div class="header">
          <div>
            <div class="brand">EduA Indonesia</div>
            <div class="sub">Slip Gaji / Honorarium Tutor</div>
          </div>
          <div class="period">Periode: <strong>${bulan}</strong></div>
        </div>
        <div class="meta">
          <div><span>Nama Tutor</span><strong>${r.nama_lengkap}</strong></div>
          <div><span>NIP</span><strong>${r.nip}</strong></div>
          <div><span>Status Tutor</span><strong>${r.tutor_cohort === 'LEGACY' ? 'Tutor Lama (Legacy)' : 'Tutor Baru'}</strong></div>
          <div><span>Frekuensi Reguler</span><strong>${r.frekuensi_mingguan}x / minggu</strong></div>
        </div>
        <table>
          <thead>
            <tr><th>Komponen Penghasilan</th><th>Rincian</th><th class="right">Nominal</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Kelas Reguler SD</td>
              <td>${r.reguler.sd} siswa</td>
              <td class="right">${formatRupiah(r.reguler.subtotal_sd)}</td>
            </tr>
            <tr>
              <td>Kelas Reguler SMP</td>
              <td>${r.reguler.smp} siswa</td>
              <td class="right">${formatRupiah(r.reguler.subtotal_smp)}</td>
            </tr>
            <tr>
              <td>Kelas Reguler SMA / Umum</td>
              <td>${r.reguler.sma} siswa</td>
              <td class="right">${formatRupiah(r.reguler.subtotal_sma)}</td>
            </tr>
            <tr>
              <td>Kelas Private (Siswa Lama)</td>
              <td>${r.private.lama_sesi} sesi selesai</td>
              <td class="right">${formatRupiah(r.private.subtotal_lama)}</td>
            </tr>
            <tr>
              <td>Kelas Private (Siswa Baru)</td>
              <td>${r.private.baru_sesi} sesi selesai</td>
              <td class="right">${formatRupiah(r.private.subtotal_baru)}</td>
            </tr>
            <tr>
              <td>Transport Fee (Kunjungan Rumah)</td>
              <td>${r.transport.kunjungan_rumah} kunjungan</td>
              <td class="right">${formatRupiah(r.transport.total)}</td>
            </tr>
            <tr>
              <td>Penyesuaian / Substitute Tutor</td>
              <td>Tambahan / pengganti</td>
              <td class="right">${formatRupiah(r.penyesuaian_substitute)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2"><strong>TOTAL DITERIMA (TAKE HOME PAY)</strong></td>
              <td class="right"><strong>${formatRupiah(r.take_home_pay)}</strong></td>
            </tr>
          </tfoot>
        </table>
        <div class="sign">
          <div>Mengetahui,<br/><strong>Finance / Admin EduA</strong><div class="line"></div></div>
          <div>Diterima oleh,<br/><strong>${r.nama_lengkap}</strong><div class="line"></div></div>
        </div>
      </div>`
      )
      .join('');

    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Slip Gaji Tutor EduA - ${bulan}</title>
  <style>
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #fff; }
    .slip { max-width: 720px; margin: 0 auto 32px; border: 1px solid #cbd5e1; border-radius: 12px; padding: 28px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f2167; padding-bottom: 14px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 800; color: #0f2167; }
    .sub { font-size: 12px; color: #64748b; margin-top: 2px; }
    .period { font-size: 13px; background: #eef2ff; color: #0f2167; padding: 6px 12px; border-radius: 999px; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; font-size: 12px; margin-bottom: 20px; background: #f8fafc; padding: 12px 16px; border-radius: 8px; }
    .meta div { display: flex; justify-content: space-between; gap: 8px; }
    .meta span { color: #64748b; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; color: #475569; }
    .right { text-align: right; font-variant-numeric: tabular-nums; }
    tfoot td { border-top: 2px solid #0f2167; border-bottom: none; font-size: 14px; color: #0f2167; padding-top: 12px; }
    .sign { display: flex; justify-content: space-between; margin-top: 36px; font-size: 12px; text-align: center; }
    .sign .line { width: 160px; border-bottom: 1px solid #94a3b8; margin: 48px auto 0; }
    @media print { body { padding: 0; } .slip { border: none; margin: 0; } }
  </style>
</head>
<body>${slipsHtml}<script>window.onload = () => { window.print(); };</script></body>
</html>`);
    win.document.close();
  };

  useEffect(() => {
    load();
  }, []);

  const handlePay = async (row: PayrollRow, metode: 'transfer' | 'tunai') => {
    setPayingId(row.id);
    try {
      const res = await api.post(`/keuangan/payroll/${row.id}/bayar`, {
        bulan,
        nominal: row.total_honor,
        metode,
      });
      notify('ok', res.data.message);
      await load(bulan);
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal membayar honor.');
      await load(bulan);
    } finally {
      setPayingId(null);
    }
  };

  const totalAll = rows.reduce((a, b) => a + b.total_honor, 0);

  const exportPayrollExcel = () => {
    const wb = XLSX.utils.book_new();
    const sheetAuto = [
      [
        'NIP',
        'Nama Tutor',
        'Status Tutor',
        'Sesi/Mgg',
        'Reguler SD (Siswa)',
        'Subtotal Reguler SD',
        'Reguler SMP (Siswa)',
        'Subtotal Reguler SMP',
        'Reguler SMA (Siswa)',
        'Subtotal Reguler SMA',
        'Private Lama (Sesi)',
        'Private Baru (Sesi)',
        'Subtotal Private',
        'Kunjungan Rumah',
        'Total Transport Fee',
        'Penyesuaian Substitute',
        'Take Home Pay (Rp)',
      ],
      ...autoRecap.map((r) => [
        r.nip,
        r.nama_lengkap,
        r.tutor_cohort,
        r.frekuensi_mingguan,
        r.reguler.sd,
        r.reguler.subtotal_sd,
        r.reguler.smp,
        r.reguler.subtotal_smp,
        r.reguler.sma,
        r.reguler.subtotal_sma,
        r.private.lama_sesi,
        r.private.baru_sesi,
        r.private.total,
        r.transport.kunjungan_rumah,
        r.transport.total,
        r.penyesuaian_substitute,
        r.take_home_pay,
      ]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheetAuto), `Rekap Otomatis ${bulan}`);
    XLSX.writeFile(wb, `Payroll_Otomatis_EduA_${bulan}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Wallet className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Payroll & Slip Gaji Otomatis
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Rekap otomatis sesi mengajar, termasuk sesi pengganti, beserta pengelompokan akun beban gaji.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => {
              setBulan(e.target.value);
              load(e.target.value);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="button"
            onClick={() => openPrintSlipWindow(autoRecap)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 print:hidden"
          >
            <Printer className="h-3.5 w-3.5" /> Cetak Semua Slip
          </button>
          <button
            onClick={exportPayrollExcel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 print:hidden"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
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

      <div className="flex flex-wrap gap-2 print:hidden">
        {[
          { key: 'auto' as const, label: 'Rekap Otomatis (Reguler + Private + Transport)' },
          { key: 'rates' as const, label: 'Master Rate Payroll (Lama vs Baru)' },
          { key: 'legacy' as const, label: 'Pembayaran & Posting Jurnal' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === t.key
                ? 'bg-edua-navy text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'auto' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Tutor &amp; Status</th>
                <th className="px-4 py-3">Reguler (SD / SMP / SMA · Sesi/Mgg)</th>
                <th className="px-4 py-3">Private (Lama / Baru)</th>
                <th className="px-4 py-3">Transport Fee</th>
                <th className="px-4 py-3">Substitute</th>
                <th className="px-4 py-3 text-right">Take Home Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {autoRecap.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Belum ada data tutor aktif untuk periode {bulan}.
                  </td>
                </tr>
              ) : (
                autoRecap.map((r) => (
                  <tr key={r.tutor_id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>{r.nama_lengkap}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            r.tutor_cohort === 'LEGACY'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {r.tutor_cohort === 'LEGACY' ? 'LAMA' : 'BARU'}
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">{r.nip}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px] font-semibold">
                        SD: {r.reguler.sd} · SMP: {r.reguler.smp} · SMA: {r.reguler.sma} ({r.frekuensi_mingguan}x/mgg)
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Subtotal: {formatRupiah(r.reguler.total)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px] font-semibold">
                        Lama: {r.private.lama_sesi} sesi · Baru: {r.private.baru_sesi} sesi
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Subtotal: {formatRupiah(r.private.total)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[11px]">{r.transport.kunjungan_rumah} kunjungan rumah</div>
                      <div className="font-mono text-[11px] font-semibold text-emerald-700">
                        {formatRupiah(r.transport.total)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono">{formatRupiah(r.penyesuaian_substitute)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-mono text-sm font-extrabold text-edua-navy">
                        {formatRupiah(r.take_home_pay)}
                      </div>
                      <button
                        type="button"
                        onClick={() => openPrintSlipWindow([r])}
                        className="mt-1 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-edua-navy hover:text-white"
                      >
                        <Printer className="h-3 w-3" /> Cetak Slip
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'rates' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 text-xs text-slate-500">
            Atur rate payroll Tutor Lama vs Baru per jenjang (SD/SMP/SMA). Untuk <strong>REGULER</strong>, tarif dasar dihitung berbasis kuota (mis. 10 siswa); untuk <strong>PRIVATE</strong>, dihitung per sesi + transport fee kunjungan ke rumah.
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2">Kategori Rate</th>
                <th className="px-3 py-2">Basis Kuota</th>
                <th className="px-3 py-2">Sesi/Mgg</th>
                <th className="px-3 py-2">Tarif Reguler (Rp)</th>
                <th className="px-3 py-2">Tarif Private/Sesi (Rp)</th>
                <th className="px-3 py-2">Transport Fee (Rp)</th>
                <th className="px-3 py-2 text-right">Simpan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rates.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2 font-bold">{r.nama_rate}</td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      value={r.basis_kuota_siswa}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, basis_kuota_siswa: Number(e.target.value) } : x))
                        )
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      value={r.frekuensi_mingguan}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, frekuensi_mingguan: Number(e.target.value) } : x))
                        )
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={r.tarif_dasar}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, tarif_dasar: Number(e.target.value) } : x))
                        )
                      }
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={r.tarif_private_sesi}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, tarif_private_sesi: Number(e.target.value) } : x))
                        )
                      }
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={r.transport_fee_default}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, transport_fee_default: Number(e.target.value) } : x))
                        )
                      }
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      disabled={savingRateId === r.id}
                      onClick={() => handleSaveRate(r)}
                      className="rounded-lg bg-edua-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-edua-navy-dark disabled:opacity-50"
                    >
                      {savingRateId === r.id ? '...' : 'Simpan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'legacy' && (
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Tutor</th>
              <th className="px-4 py-3">Akun Beban Otomatis</th>
              <th className="px-4 py-3 text-center">Sesi Aktual</th>
              <th className="px-4 py-3 text-right">Total Honor</th>
              <th className="px-4 py-3 text-right print:hidden">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                  Belum ada data tutor aktif.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.nama_lengkap}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {r.nip} • {r.status_kepegawaian}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-mono font-bold text-edua-navy dark:text-blue-300">{r.kode_akun_beban}</span>
                    <div className="text-[11px] text-slate-500">{r.nama_akun_beban}</div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono font-bold">{r.jumlah_sesi}</span>
                    {r.sesi_pengganti_diambil > 0 && (
                      <div className="text-[10px] font-bold text-emerald-600">
                        +{r.sesi_pengganti_diambil} substitute
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-edua-navy dark:text-blue-300">
                    {formatRupiah(r.total_honor)}
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    {r.sudah_dibayar ? (
                      <div className="inline-flex flex-col items-end">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Lunas
                        </span>
                        {r.ref_jurnal && (
                          <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                            {r.ref_jurnal}
                          </span>
                        )}
                      </div>
                    ) : r.total_honor > 0 ? (
                      <button
                        onClick={() => handlePay(r, 'transfer')}
                        disabled={payingId === r.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Banknote className="h-3.5 w-3.5" />{' '}
                        {payingId === r.id ? 'Memproses...' : 'Bayar & Auto-Jurnal'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Rp 0</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold dark:border-slate-700 dark:bg-slate-800/60">
              <td colSpan={3} className="px-4 py-3 text-xs uppercase">Total Beban Honor Bulan {bulan}</td>
              <td className="px-4 py-3 text-right font-mono text-base tabular-nums text-edua-navy dark:text-blue-300">
                {formatRupiah(totalAll)}
              </td>
              <td className="print:hidden" />
            </tr>
          </tfoot>
        </table>
      </div>
      )}
    </div>
  );
}
