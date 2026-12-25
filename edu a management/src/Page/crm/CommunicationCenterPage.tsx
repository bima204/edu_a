import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, Send, Edit3, Save, CheckCircle2, AlertCircle, Sparkles, QrCode, Link2, Unlink, RefreshCw, Search, Headset, Bot, Reply, X } from 'lucide-react';
import { api } from '@/services/api';
import { PaginationBar } from '@/components/PaginationBar';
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
  jam_kelas?: string;
  status_absen: string;
}

interface WebChatSession {
  id: number;
  visitor_token: string;
  nama_pengunjung: string;
  no_wa: string | null;
  status: 'ai_mode' | 'waiting_admin' | 'admin_replied' | 'closed';
  last_message_at: string;
  last_message?: string | null;
  last_sender?: string | null;
}

interface WebChatMessage {
  id: number;
  sender: 'visitor' | 'ai' | 'admin';
  message: string;
  reply_to_sender?: string | null;
  reply_to_text?: string | null;
  created_at: string;
}

const PLACEHOLDERS = [
  '{{nama_ortu}}',
  '{{nama_siswa}}',
  '{{jenjang}}',
  '{{jadwal_berikutnya}}',
  '{{jam_kelas}}',
  '{{total_sesi}}',
  '{{extra_sesi}}',
  '{{nominal_tagihan}}',
  '{{status_absen}}',
];

const QUEUE_TABS = [
  { key: 'AWAL_BULAN', label: 'Tagihan Awal Bulan', defaultTpl: 'TAGIHAN_AWAL_BULAN' },
  { key: 'AKHIR_BULAN', label: 'Tagihan Akhir Bulan', defaultTpl: 'TAGIHAN_AKHIR_BULAN_REGULER' },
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
    .replace(/\{\{jam_kelas\}\}/g, item.jam_kelas || '14.30')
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
  const tplTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cursorPosRef = useRef<{ start: number; end: number } | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [queueSearch, setQueueSearch] = useState('');
  const [jamFilter, setJamFilter] = useState('');
  const [queuePage, setQueuePage] = useState(1);
  const [expandedPreviewId, setExpandedPreviewId] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<{ item: QueueItem; message: string } | null>(null);
  const [waStatus, setWaStatus] = useState<{
    status: 'disconnected' | 'connecting' | 'qr' | 'connected';
    qrDataUrl: string | null;
    pairingCode: string | null;
    connectedUser: { name?: string; phone?: string } | null;
    lastError: string | null;
  }>({ status: 'disconnected', qrDataUrl: null, pairingCode: null, connectedUser: null, lastError: null });
  const [waBusy, setWaBusy] = useState(false);
  const [blasting, setBlasting] = useState(false);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [webSessions, setWebSessions] = useState<WebChatSession[]>([]);
  const [webWaitingCount, setWebWaitingCount] = useState(0);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [activeChatMsgs, setActiveChatMsgs] = useState<WebChatMessage[]>([]);
  const [chatReply, setChatReply] = useState('');
  const [sendingChatReply, setSendingChatReply] = useState(false);
  const [adminReplyTo, setAdminReplyTo] = useState<WebChatMessage | null>(null);

  const loadWebSessions = async () => {
    try {
      const res = await api.get('/chat/sessions');
      setWebSessions(res.data?.sessions || []);
      setWebWaitingCount(Number(res.data?.waitingCount || 0));
    } catch {
      // silent
    }
  };

  const loadWebMessages = async (sessionId: number) => {
    try {
      const res = await api.get(`/chat/sessions/${sessionId}/messages`);
      setActiveChatMsgs(res.data?.messages || []);
    } catch {
      notify('err', 'Gagal memuat percakapan chat web.');
    }
  };

  useEffect(() => {
    loadWebSessions();
  }, []);

  useEffect(() => {
    if (tab !== 'WEB_CHAT') return;
    loadWebSessions();
    if (activeChatId) loadWebMessages(activeChatId);
    const timer = setInterval(() => {
      loadWebSessions();
      if (activeChatId) loadWebMessages(activeChatId);
    }, 6000);
    return () => clearInterval(timer);
  }, [tab, activeChatId]);

  const handleSendWebReply = async (sendWaAlso: boolean) => {
    if (!activeChatId || !chatReply.trim()) return;
    const currentSession = webSessions.find((s) => s.id === activeChatId);
    const replySenderLabel = adminReplyTo
      ? adminReplyTo.sender === 'admin'
        ? 'Admin EduA'
        : adminReplyTo.sender === 'ai'
          ? 'Asisten AI'
          : currentSession?.nama_pengunjung || 'Pengunjung'
      : undefined;
    const replySnippet = adminReplyTo ? String(adminReplyTo.message || '').slice(0, 140) : undefined;
    setSendingChatReply(true);
    try {
      const res = await api.post(`/chat/sessions/${activeChatId}/reply`, {
        message: chatReply.trim(),
        reply_to_sender: replySenderLabel,
        reply_to_text: replySnippet,
        send_wa: sendWaAlso,
      });
      setChatReply('');
      setAdminReplyTo(null);
      setActiveChatMsgs(res.data?.messages || []);
      notify('ok', res.data?.message || 'Balasan terkirim.');
      loadWebSessions();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengirim balasan.'
      );
    } finally {
      setSendingChatReply(false);
    }
  };

  const handleCloseWebSession = async (sessionId: number) => {
    try {
      const res = await api.patch(`/chat/sessions/${sessionId}/close`);
      if (Array.isArray(res.data?.messages)) setActiveChatMsgs(res.data.messages);
      notify('ok', res.data?.message || 'Sesi live chat diakhiri.');
      loadWebSessions();
    } catch {
      notify('err', 'Gagal mengakhiri sesi chat.');
    }
  };

  const handleRequestMoveWa = async (sessionId: number) => {
    try {
      const res = await api.post(`/chat/sessions/${sessionId}/request-wa`);
      if (Array.isArray(res.data?.messages)) setActiveChatMsgs(res.data.messages);
      notify('ok', res.data?.message || 'Permintaan pindah ke WhatsApp terkirim.');
      loadWebSessions();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengajukan pindah ke WA.'
      );
    }
  };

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
      setQueuePage(1);
    } catch {
      notify('err', 'Gagal memuat antrean blast WA.');
    }
  };

  const loadWaStatus = async () => {
    try {
      const res = await api.get('/wa/session/status');
      if (res.data) setWaStatus(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadTemplates();
    loadQueue('AWAL_BULAN');
    loadWaStatus();
  }, []);

  useEffect(() => {
    if (waStatus.status !== 'connecting' && waStatus.status !== 'qr') return;
    const t = window.setInterval(loadWaStatus, 2500);
    return () => window.clearInterval(t);
  }, [waStatus.status]);

  const handleConnectWa = async () => {
    setWaBusy(true);
    try {
      const res = await api.post('/wa/session/connect', {});
      setWaStatus(res.data);
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal memulai tautan WA.');
    } finally {
      setWaBusy(false);
    }
  };

  const handleDisconnectWa = async () => {
    setWaBusy(true);
    try {
      const res = await api.post('/wa/session/disconnect');
      setWaStatus(res.data);
      notify('ok', 'Tautan WhatsApp diputuskan.');
    } finally {
      setWaBusy(false);
    }
  };

  const handleSelectTab = (nextTab: string, defaultTplKode: string) => {
    setTab(nextTab);
    loadQueue(nextTab);
    const match = templates.find((t) => t.kode === defaultTplKode);
    if (match) {
      setSelectedTplId(match.id);
      setCustomTplText(match.isi_pesan);
    }
  };

  const syncCursorPos = () => {
    const el = tplTextareaRef.current;
    if (!el) return;
    cursorPosRef.current = {
      start: el.selectionStart ?? customTplText.length,
      end: el.selectionEnd ?? customTplText.length,
    };
  };

  const insertPlaceholderAtCursor = (ph: string) => {
    const el = tplTextareaRef.current;
    const saved = cursorPosRef.current;
    const start = el && document.activeElement === el
      ? (el.selectionStart ?? customTplText.length)
      : (saved?.start ?? el?.selectionStart ?? customTplText.length);
    const end = el && document.activeElement === el
      ? (el.selectionEnd ?? customTplText.length)
      : (saved?.end ?? el?.selectionEnd ?? customTplText.length);

    const before = customTplText.slice(0, start);
    const after = customTplText.slice(end);
    const next = `${before}${ph}${after}`;
    const pos = start + ph.length;
    cursorPosRef.current = { start: pos, end: pos };
    setCustomTplText(next);
    window.requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    const current = templates.find((t) => Number(t.id) === Number(selectedTplId));
    if (!current) {
      notify('err', 'Pilih template terlebih dahulu.');
      return;
    }
    try {
      await api.put(`/wa/templates/${current.id}`, {
        nama_template: current.nama_template,
        kategori: current.kategori,
        isi_pesan: customTplText,
      });
      notify('ok', 'Template pesan WA berhasil disimpan.');
      loadTemplates();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menyimpan template.');
    }
  };

  const sendWaMessage = async (item: QueueItem, messageText: string) => {
    const cleanPhone = String(item.no_wa || '').replace(/\D/g, '');
    if (!cleanPhone) {
      notify('err', `Nomor WA ${item.nama_siswa} kosong.`);
      return;
    }

    setSendingId(item.siswa_id);
    try {
      const res = await api.post('/wa/send-direct', {
        siswa_id: item.siswa_id,
        no_tujuan: cleanPhone,
        kategori: tab,
        isi_pesan: messageText,
      });
      notify('ok', res.data?.message || `Pesan terkirim langsung ke ${item.nama_ortu}.`);
    } catch (err: unknown) {
      loadWaStatus();
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'WhatsApp belum terhubung. Klik Tautkan WA (QR) di atas terlebih dahulu.');
    } finally {
      setSendingId(null);
    }
  };

  const filteredQueue = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return queue.filter((item) => {
      if (tab === 'JADWAL' && jamFilter && item.jam_kelas !== jamFilter) return false;
      if (!q) return true;
      return (
        (item.nama_siswa || '').toLowerCase().includes(q) ||
        (item.no_wa || '').toLowerCase().includes(q) ||
        (item.jenjang || '').toLowerCase().includes(q)
      );
    });
  }, [queue, queueSearch, tab, jamFilter]);

  const handleBlastAll = async () => {
    if (waStatus.status !== 'connected') {
      notify('err', 'Tautkan WhatsApp (Scan QR) terlebih dahulu agar bisa Blast langsung dari sistem.');
      return;
    }
    const validItems = filteredQueue
      .filter((item) => String(item.no_wa || '').replace(/\D/g, '').length >= 9)
      .map((item) => ({
        siswa_id: item.siswa_id,
        no_wa: item.no_wa,
        isi_pesan: renderTemplate(customTplText, item),
      }));
    if (validItems.length === 0) {
      notify('err', 'Tidak ada nomor WA valid di antrean ini.');
      return;
    }
    setBlasting(true);
    try {
      const res = await api.post('/wa/blast-direct', {
        items: validItems,
        kategori: tab,
      });
      notify('ok', res.data?.message || `Blast selesai untuk ${validItems.length} siswa.`);
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menjalankan WA Blast.');
    } finally {
      setBlasting(false);
    }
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

      {/* Panel Tautkan WhatsApp Langsung (Scan QR) */}
      <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs dark:border-emerald-900/40 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${waStatus.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">Tautan WhatsApp Sistem</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  waStatus.status === 'connected'
                    ? 'bg-emerald-100 text-emerald-700'
                    : waStatus.status === 'qr' || waStatus.status === 'connecting'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-500'
                }`}>
                  {waStatus.status === 'connected'
                    ? `Terhubung (+${waStatus.connectedUser?.phone || ''})`
                    : waStatus.status === 'qr'
                      ? 'Menunggu Scan QR'
                      : waStatus.status === 'connecting'
                        ? 'Menghubungkan...'
                        : 'Belum Terhubung'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {waStatus.status === 'connected'
                  ? 'Siap kirim pesan langsung 1-per-1 atau WA Blast massal tanpa membuka tab WhatsApp Web.'
                  : 'Scan QR dari WhatsApp HP Anda agar pesan terkirim langsung dari sistem ini.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadWaStatus}
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700"
              title="Refresh status WA"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            {waStatus.status === 'connected' ? (
              <button
                type="button"
                disabled={waBusy}
                onClick={handleDisconnectWa}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <Unlink className="h-3.5 w-3.5" /> Putuskan WA
              </button>
            ) : (
              <button
                type="button"
                disabled={waBusy}
                onClick={handleConnectWa}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Link2 className="h-3.5 w-3.5" /> {waBusy ? 'Membuat QR...' : 'Tautkan WA (QR)'}
              </button>
            )}
          </div>
        </div>

        {(waStatus.qrDataUrl || waStatus.lastError) && waStatus.status !== 'connected' && (
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            {waStatus.qrDataUrl && (
              <img
                src={waStatus.qrDataUrl}
                alt="QR Tautkan WhatsApp"
                className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xs"
              />
            )}
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-800 dark:text-white">Cara Menautkan:</div>
              <div>1. Buka <strong>WhatsApp</strong> di HP Anda → Ketuk menu <strong>Perangkat Tertaut</strong>.</div>
              <div>2. Ketuk <strong>Tautkan Perangkat</strong> lalu arahkan kamera ke QR di samping.</div>
              {waStatus.lastError && <div className="pt-1 font-semibold text-rose-600">{waStatus.lastError}</div>}
            </div>
          </div>
        )}
      </div>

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
        <button
          type="button"
          onClick={() => setTab('WEB_CHAT')}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
            tab === 'WEB_CHAT'
              ? 'bg-emerald-600 text-white'
              : 'border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <Headset className="h-3.5 w-3.5" />
          <span>Chat Web (CS)</span>
          {webWaitingCount > 0 && (
            <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
              {webWaitingCount}
            </span>
          )}
        </button>
      </div>

      {tab === 'WEB_CHAT' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Visitor Chat Sessions */}
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Pesan Masuk Web ({webSessions.length})
              </span>
              <button
                type="button"
                onClick={loadWebSessions}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                title="Refresh Chat"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
            {webSessions.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Belum ada chat masuk dari widget CS di Landing Page.
              </div>
            ) : (
              <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
                {webSessions.map((s) => {
                  const active = activeChatId === s.id;
                  const statusLabel =
                    s.status === 'waiting_admin'
                      ? { text: 'Butuh Admin', cls: 'bg-rose-100 text-rose-700' }
                      : s.status === 'admin_replied'
                        ? { text: 'Dibalas', cls: 'bg-emerald-100 text-emerald-700' }
                        : s.status === 'closed'
                          ? { text: 'Ditutup', cls: 'bg-slate-100 text-slate-500' }
                          : { text: 'AI Mode', cls: 'bg-blue-100 text-blue-700' };
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(s.id);
                        loadWebMessages(s.id);
                      }}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-edua-navy bg-blue-50/60 dark:bg-slate-800'
                          : 'border-slate-200/80 hover:bg-slate-50 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-slate-800 dark:text-white">
                          {s.nama_pengunjung}
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusLabel.cls}`}>
                          {statusLabel.text}
                        </span>
                      </div>
                      {s.no_wa && <div className="mt-0.5 font-mono text-[10.5px] text-slate-500">WA: {s.no_wa}</div>}
                      {s.last_message && (
                        <p className="mt-1 truncate text-[11px] text-slate-500">{s.last_message}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Active Chat Thread */}
          <div className="lg:col-span-2 flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden min-h-[460px]">
            {!activeChatId ? (
              <div className="flex flex-1 items-center justify-center p-10 text-center text-xs text-slate-400">
                Pilih pengunjung di sebelah kiri untuk melihat percakapan &amp; membalas langsung ke widget CS di website.
              </div>
            ) : (
              (() => {
                const currentSession = webSessions.find((s) => s.id === activeChatId);
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
                      <div>
                        <div className="text-sm font-extrabold">{currentSession?.nama_pengunjung || 'Pengunjung'}</div>
                        <div className="text-[11px] text-slate-500">
                          {currentSession?.no_wa ? `No. WA: ${currentSession.no_wa}` : 'Tanpa nomor WA (balasan tampil di web)'}
                        </div>
                      </div>
                      {currentSession?.status !== 'closed' && (
                        <div className="flex flex-wrap items-center gap-2">
                          {currentSession?.no_wa && (
                            <button
                              type="button"
                              onClick={() => handleRequestMoveWa(activeChatId)}
                              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                            >
                              Ajukan Pindah ke WA
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCloseWebSession(activeChatId)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Akhiri Sesi Live Chat
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4 dark:bg-slate-950/40 max-h-[380px]">
                      {activeChatMsgs.map((m) => {
                        const isAdmin = m.sender === 'admin';
                        const isAi = m.sender === 'ai';
                        return (
                          <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs whitespace-pre-line leading-relaxed shadow-xs ${
                                isAdmin
                                  ? 'bg-edua-navy text-white'
                                  : isAi
                                    ? 'border border-blue-200 bg-blue-50 text-slate-700'
                                    : 'border border-slate-200 bg-white text-slate-800'
                              }`}
                            >
                              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold opacity-80">
                                <span className="flex items-center gap-1">
                                  {isAdmin ? (
                                    <>
                                      <Headset className="h-3 w-3" /> Admin EduA
                                    </>
                                  ) : isAi ? (
                                    <>
                                      <Bot className="h-3 w-3" /> Asisten AI
                                    </>
                                  ) : (
                                    currentSession?.nama_pengunjung || 'Pengunjung'
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setAdminReplyTo(m)}
                                  className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-semibold ${
                                    isAdmin ? 'text-sky-200 hover:bg-white/10' : 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-700'
                                  }`}
                                >
                                  <Reply className="h-2.5 w-2.5" /> Reply
                                </button>
                              </div>
                              {m.reply_to_text && (
                                <div
                                  className={`mb-2 rounded-lg border-l-[3px] px-2.5 py-1.5 text-[10.5px] leading-snug ${
                                    isAdmin
                                      ? 'border-sky-300 bg-white/10 text-sky-100'
                                      : 'border-edua-navy bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  <div className="font-bold opacity-90">{m.reply_to_sender || 'Pesan'}</div>
                                  <div className="line-clamp-2 opacity-85">{m.reply_to_text}</div>
                                </div>
                              )}
                              {m.message}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-slate-200 p-3 space-y-2 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          {
                            label: 'Sapaan Pembuka',
                            text: `Halo Bapak/Ibu ${currentSession?.nama_pengunjung || ''}, selamat datang di EduA Indonesia! Bersama saya Admin EduA, ada yang bisa kami bantu?`,
                          },
                          {
                            label: 'Tanya Jenjang & Program',
                            text: `Halo Bapak/Ibu ${currentSession?.nama_pengunjung || ''}, terima kasih telah menghubungi EduA. Untuk rencana belajarnya, apakah untuk jenjang TK/SD, SMP, SMA, atau Umum?`,
                          },
                          {
                            label: 'Lanjut via WhatsApp',
                            text: `Baik Bapak/Ibu ${currentSession?.nama_pengunjung || ''}, informasi jadwal & rincian biaya sudah kami siapkan. Apakah berkenan kami kirimkan detailnya ke WhatsApp ${currentSession?.no_wa || 'Anda'}?`,
                          },
                        ].map((tpl) => (
                          <button
                            key={tpl.label}
                            type="button"
                            onClick={() => setChatReply(tpl.text)}
                            className="rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[10.5px] font-bold text-edua-navy hover:bg-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300"
                          >
                            + {tpl.label}
                          </button>
                        ))}
                      </div>
                      {adminReplyTo && (
                        <div className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-edua-navy bg-slate-50 px-3 py-1.5 text-[11px] dark:bg-slate-800">
                          <span className="truncate text-slate-600 dark:text-slate-300">
                            <strong className="text-edua-navy dark:text-blue-300">Membalas: </strong>
                            {adminReplyTo.message}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdminReplyTo(null)}
                            className="shrink-0 text-slate-400 hover:text-slate-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      <textarea
                        rows={2}
                        value={chatReply}
                        onChange={(e) => setChatReply(e.target.value)}
                        placeholder="Tulis balasan Admin (otomatis tampil di widget chat pengunjung)..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                      />
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={sendingChatReply || !chatReply.trim()}
                          onClick={() => handleSendWebReply(false)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" /> {sendingChatReply ? 'Mengirim...' : 'Kirim Balasan ke Web'}
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()
            )}
          </div>
        </div>
      ) : (
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Template Customizer */}
        <form
          onSubmit={handleSaveTemplate}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-4 lg:self-start"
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
            ref={tplTextareaRef}
            rows={6}
            spellCheck={false}
            value={customTplText}
            onChange={(e) => {
              setCustomTplText(e.target.value);
              cursorPosRef.current = {
                start: e.target.selectionStart ?? e.target.value.length,
                end: e.target.selectionEnd ?? e.target.value.length,
              };
            }}
            onClick={syncCursorPos}
            onKeyUp={syncCursorPos}
            onSelect={syncCursorPos}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="flex flex-wrap gap-1">
            {PLACEHOLDERS.map((ph) => (
              <button
                key={ph}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertPlaceholderAtCursor(ph)}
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
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={queueSearch}
                  onChange={(e) => {
                    setQueueSearch(e.target.value);
                    setQueuePage(1);
                  }}
                  placeholder="Cari nama anak atau nomor WA..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <span className="text-xs font-bold text-slate-600">
                Siap Kirim: <strong className="text-edua-navy">{filteredQueue.length} siswa</strong>
              </span>
              {filteredQueue.length > 0 && (
                <button
                  type="button"
                  disabled={blasting || waStatus.status !== 'connected'}
                  onClick={handleBlastAll}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-45"
                  title={waStatus.status !== 'connected' ? 'Tautkan WA terlebih dahulu untuk Blast otomatis' : 'Kirim langsung ke semua siswa di daftar ini'}
                >
                  <Send className="h-3.5 w-3.5" />
                  {blasting ? 'Mengirim Blast...' : `Blast Semua (${filteredQueue.length})`}
                </button>
              )}
            </div>

            {tab === 'JADWAL' && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2 text-[11px] dark:border-slate-800">
                <span className="font-bold text-slate-500">Filter Jam Kelas:</span>
                {['', '13.00', '14.30', '16.00', '18.30'].map((jm) => (
                  <button
                    key={jm || 'all'}
                    type="button"
                    onClick={() => {
                      setJamFilter(jm);
                      setQueuePage(1);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-bold transition ${
                      jamFilter === jm
                        ? 'bg-edua-navy text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {jm ? `Pukul ${jm}` : 'Semua Jam'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredQueue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
              Tidak ada siswa yang cocok dengan filter ini.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredQueue.slice((queuePage - 1) * 10, queuePage * 10).map((item) => {
                const previewText = renderTemplate(customTplText, item);
                const isExpanded = expandedPreviewId === item.siswa_id;
                const firstLine = previewText.replace(/\s+/g, ' ').trim();
                return (
                  <div
                    key={item.siswa_id}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-extrabold">{item.nama_siswa}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {item.jenjang}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {item.report_frequency}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          WA: <strong className="font-mono">{item.no_wa || '-'}</strong> · Tagihan:{' '}
                          <strong className="font-mono text-edua-navy">{formatRupiah(item.nominal_tagihan)}</strong> · Hadir:{' '}
                          {item.total_sesi} sesi (Extra: {item.extra_sesi})
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingItem({ item, message: previewText })}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Preview &amp; Edit
                        </button>
                        <button
                          type="button"
                          disabled={sendingId === item.siswa_id}
                          onClick={() => sendWaMessage(item, previewText)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" /> {sendingId === item.siswa_id ? 'Mengirim...' : 'Kirim WA'}
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedPreviewId(isExpanded ? null : item.siswa_id)}
                      className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-1.5 text-left text-[11px] text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <span className={isExpanded ? 'whitespace-pre-line leading-relaxed' : 'truncate'}>
                        {isExpanded ? previewText : firstLine}
                      </span>
                      <span className="shrink-0 font-bold text-edua-navy dark:text-blue-300">
                        {isExpanded ? 'Tutup' : 'Lihat'}
                      </span>
                    </button>
                  </div>
                );
              })}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <PaginationBar page={queuePage} totalItems={filteredQueue.length} onPageChange={setQueuePage} label="siswa" />
              </div>
            </div>
          )}
        </div>
      </div>
      )}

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
