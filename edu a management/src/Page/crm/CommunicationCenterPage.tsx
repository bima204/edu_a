import { useEffect, useState, type FormEvent } from 'react';
import { MessageCircle, Send, Edit3, Save, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '@/services/api';
import { formatRupiah } from '@/lib/format';

interface WaTemplate {
  id: number;
  kode: string;
  nama_template: string;
  kategori: 'TAGIHAN' | 'JADWAL' | 'ABSENSI' | 'UMUM';
  isi_pesan: string;
}

interface QueueItem {
  siswa_id: number;
  nama_siswa: string;
  nama_ortu: string;
  jenjang: string;
  no_wa: string;
  cohort_type: string;
  billing_reminder_type: string;
  report_frequency: string;
  nominal_tagihan: number;
  total_sesi: number;
  extra_sesi: number;
  jadwal_berikutnya: string;
  status_absen: string;
}

const PLACEHOLDERS = [
  '{{nama_ortu}}',
  '{{nama_siswa}}',
  '{{jenjang}}',
  '{{jadwal_berikutnya}}',
  '{{total_sesi}}',
  '{{extra_sesi}}',
  '{{nominal_tagihan}}',
  '{{status_absen}}',
];

const QUEUE_TABS = [
  { key: 'AWAL_BULAN', label: 'Tagihan Awal Bulan', defaultTpl: 'TAGIHAN_AWAL_BULAN' },
  { key: 'AKHIR_BULAN', label: 'Tagihan Akhir Bulan', defaultTpl: 'TAGIHAN_AKHIR_BULAN' },
  { key: 'EXTRA_SESI', label: 'Kelebihan Sesi (>Kuota)', defaultTpl: 'TAGIHAN_AKHIR_BULAN' },
  { key: 'ALPA', label: 'Alpa / Belum Berangkat', defaultTpl: 'TINDAK_LANJUT_ABSENSI' },
  { key: 'JADWAL', label: 'Pengingat Jadwal', defaultTpl: 'PENGINGAT_JADWAL' },
];

function renderTemplate(tpl: string, item: QueueItem) {
  return tpl
    .replace(/\{\{nama_ortu\}\}/g, item.nama_ortu)
    .replace(/\{\{nama_siswa\}\}/g, item.nama_siswa)
    .replace(/\{\{jenjang\}\}/g, item.jenjang)
    .replace(/\{\{jadwal_berikutnya\}\}/g, item.jadwal_berikutnya)
    .replace(/\{\{total_sesi\}\}/g, String(item.total_sesi))
    .replace(/\{\{extra_sesi\}\}/g, String(item.extra_sesi))
    .replace(/\{\{nominal_tagihan\}\}/g, item.nominal_tagihan.toLocaleString('id-ID'))
    .replace(/\{\{status_absen\}\}/g, item.status_absen);
}

export function CommunicationCenterPage() {
  const [tab, setTab] = useState('AWAL_BULAN');
  const [templates, setTemplates] = useState<WaTemplate[]>([]);
  const [selectedTplId, setSelectedTplId] = useState<number | ''>('');
  const [customTplText, setCustomTplText] = useState('');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [editingItem, setEditingItem] = useState<{ item: QueueItem; message: string } | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadTemplates = async () => {
    try {
      const res = await api.get('/wa/templates');
      const list: WaTemplate[] = res.data.templates || [];
      setTemplates(list);
      if (list.length > 0 && !selectedTplId) {
        setSelectedTplId(list[0].id);
        setCustomTplText(list[0].isi_pesan);
      }
    } catch {
      notify('err', 'Gagal memuat template WA.');
    }
  };

  const loadQueue = async (activeTab = tab) => {
    try {
      const res = await api.get('/wa/queue', { params: { tab: activeTab } });
      setQueue(res.data.queue || []);
    } catch {
      notify('err', 'Gagal memuat antrean blast WA.');
    }
  };

  useEffect(() => {
    loadTemplates();
    loadQueue('AWAL_BULAN');
  }, []);

  const handleSelectTab = (nextTab: string, defaultTplKode: string) => {
    setTab(nextTab);
    loadQueue(nextTab);
    const match = templates.find((t) => t.kode === defaultTplKode);
    if (match) {
      setSelectedTplId(match.id);
      setCustomTplText(match.isi_pesan);
    }
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    const current = templates.find((t) => t.id === selectedTplId);
    if (!current) return;
    try {
      await api.put(`/wa/templates/${current.id}`, {
        nama_template: current.nama_template,
        kategori: current.kategori,
        isi_pesan: customTplText,
      });
      notify('ok', 'Template pesan WA berhasil disimpan.');
      loadTemplates();
    } catch {
      notify('err', 'Gagal menyimpan template.');
    }
  };

  const sendWaMessage = async (item: QueueItem, messageText: string) => {
    const cleanPhone = String(item.no_wa || '').replace(/\D/g, '');
    if (!cleanPhone) {
      notify('err', `Nomor WA ${item.nama_siswa} kosong.`);
      return;
    }
    const intlPhone = cleanPhone.startsWith('0') ? `62${cleanPhone.slice(1)}` : cleanPhone;
    window.open(`https://wa.me/${intlPhone}?text=${encodeURIComponent(messageText)}`, '_blank', 'noopener,noreferrer');
    await api.post('/wa/logs', {
      siswa_id: item.siswa_id,
      no_tujuan: intlPhone,
      kategori: tab,
      isi_pesan: messageText,
    }).catch(() => {});
    notify('ok', `Pesan WA untuk ${item.nama_ortu} dibuka.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <MessageCircle className="h-6 w-6 text-emerald-600" />
          Pusat Komunikasi Orang Tua (WA Blast &amp; Template)
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Satu pintu untuk pengingat tagihan (awal/akhir bulan), kelebihan sesi, jadwal terdekat, dan tindak lanjut absensi.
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

      {/* Filter Queue Tabs */}
      <div className="flex flex-wrap gap-2">
        {QUEUE_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => handleSelectTab(t.key, t.defaultTpl)}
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Template Customizer */}
        <form
          onSubmit={handleSaveTemplate}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <Sparkles className="h-4 w-4 text-edua-navy" />
            Template Pesan Dinamis
          </div>
          <select
            value={selectedTplId}
            onChange={(e) => {
              const id = Number(e.target.value);
              setSelectedTplId(id);
              const found = templates.find((t) => t.id === id);
              if (found) setCustomTplText(found.isi_pesan);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                [{t.kategori}] {t.nama_template}
              </option>
            ))}
          </select>

          <textarea
            rows={6}
            value={customTplText}
            onChange={(e) => setCustomTplText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="flex flex-wrap gap-1">
            {PLACEHOLDERS.map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={() => setCustomTplText((prev) => `${prev} ${ph}`)}
                className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[10px] font-semibold text-slate-700 hover:bg-edua-navy-soft hover:text-edua-navy dark:bg-slate-800 dark:text-slate-300"
              >
                {ph}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark"
          >
            <Save className="h-3.5 w-3.5" /> Simpan Perubahan Template
          </button>
        </form>

        {/* Right: Ready-to-Send Queue */}
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-600">
              Antrean Siap Kirim: <strong className="text-edua-navy">{queue.length} siswa</strong>
            </span>
          </div>

          {queue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
              Tidak ada siswa pada kategori antrean ini.
            </div>
          ) : (
            <div className="space-y-3">
              {queue.map((item) => {
                const previewText = renderTemplate(customTplText, item);
                return (
                  <div
                    key={item.siswa_id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold">{item.nama_siswa}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {item.jenjang}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Laporan: {item.report_frequency}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          WA: <strong className="font-mono">{item.no_wa || '-'}</strong> · Tagihan:{' '}
                          <strong className="font-mono text-edua-navy">{formatRupiah(item.nominal_tagihan)}</strong> · Hadir:{' '}
                          {item.total_sesi} sesi (Extra: {item.extra_sesi})
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingItem({ item, message: previewText })}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Preview &amp; Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => sendWaMessage(item, previewText)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Send className="h-3.5 w-3.5" /> Kirim WA
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {previewText}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Preview & Edit Custom Pesan per Anak */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <h3 className="text-sm font-extrabold">
              Preview &amp; Edit Pesan Khusus — {editingItem.item.nama_siswa}
            </h3>
            <p className="text-xs text-slate-500">
              Sesuaikan isi pesan jika ada keluhan atau catatan khusus sebelum dikirim ke WhatsApp orang tua.
            </p>
            <textarea
              rows={6}
              value={editingItem.message}
              onChange={(e) => setEditingItem({ ...editingItem, message: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  sendWaMessage(editingItem.item, editingItem.message);
                  setEditingItem(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" /> Kirim ke WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
