import React, { useEffect, useRef, useState } from 'react';
import { Bot, Headset, MessageCircle, Reply, Send, X } from 'lucide-react';
import api from '@/services/api';

interface ChatMsg {
  id: number;
  sender: 'visitor' | 'ai' | 'admin';
  message: string;
  msg_type?: string | null;
  reply_to_sender?: string | null;
  reply_to_text?: string | null;
  created_at?: string;
}

const TOKEN_STORAGE_KEY = 'edua_cs_visitor_token';
const NAME_STORAGE_KEY = 'edua_cs_visitor_name';
const WA_STORAGE_KEY = 'edua_cs_visitor_wa';

function getOrCreateVisitorToken(): string {
  try {
    let tok = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!tok) {
      tok = `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(TOKEN_STORAGE_KEY, tok);
    }
    return tok;
  } catch {
    return `web_${Date.now().toString(36)}`;
  }
}

const QUICK_FAQS = [
  'Info Program & Tarif',
  'Jadwal Kelas',
  'Lokasi & Kontak WA',
  'Cara Daftar',
];

export function EduAChatWidget() {
  const [open, setOpen] = useState(false);
  const [visitorToken] = useState(getOrCreateVisitorToken);
  const [visitorName, setVisitorName] = useState(() => localStorage.getItem(NAME_STORAGE_KEY) || '');
  const [visitorWa, setVisitorWa] = useState(() => localStorage.getItem(WA_STORAGE_KEY) || '');
  const [identityReady, setIdentityReady] = useState(() =>
    Boolean(localStorage.getItem(NAME_STORAGE_KEY) && localStorage.getItem(WA_STORAGE_KEY))
  );
  const [sessionStatus, setSessionStatus] = useState<'ai_mode' | 'waiting_admin' | 'admin_replied' | 'closed'>('ai_mode');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMsg | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadHistory = async () => {
    try {
      const res = await api.get('/management/chat/history', { params: { visitor_token: visitorToken } });
      if (res.data?.success) {
        if (res.data.session?.status) setSessionStatus(res.data.session.status);
        if (Array.isArray(res.data.messages)) setMessages(res.data.messages);
      }
    } catch {
      // silent
    }
  };

  useEffect(() => {
    if (!open) return;
    loadHistory();
    const timer = setInterval(loadHistory, 5000);
    return () => clearInterval(timer);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, open]);

  const sendMessage = async (text: string, requestAdmin = false) => {
    const clean = text.trim();
    if (!clean || sending) return;
    const replySenderLabel =
      !requestAdmin && replyTo
        ? replyTo.sender === 'admin'
          ? 'Admin EduA'
          : replyTo.sender === 'ai'
            ? 'Asisten AI'
            : visitorName.trim() || 'Anda'
        : undefined;
    const replySnippet =
      !requestAdmin && replyTo ? String(replyTo.message || '').replace(/\*\*/g, '').slice(0, 140) : undefined;
    setSending(true);
    try {
      if (visitorName.trim()) localStorage.setItem(NAME_STORAGE_KEY, visitorName.trim());
      if (visitorWa.trim()) localStorage.setItem(WA_STORAGE_KEY, visitorWa.trim());
      const res = await api.post('/management/chat/message', {
        visitor_token: visitorToken,
        nama_pengunjung: visitorName.trim() || 'Pengunjung Web',
        no_wa: visitorWa.trim() || undefined,
        message: clean,
        reply_to_sender: replySenderLabel,
        reply_to_text: replySnippet,
        request_admin: requestAdmin,
      });
      if (res.data?.success) {
        if (res.data.session?.status) setSessionStatus(res.data.session.status);
        if (Array.isArray(res.data.messages)) setMessages(res.data.messages);
        if (!requestAdmin) {
          setInput('');
          setReplyTo(null);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'ai',
          message: 'Maaf, layanan sedang sibuk. Anda juga dapat menghubungi WhatsApp Admin EduA di +62 877-0525-8885.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleConnectTeam = async () => {
    await sendMessage('Saya ingin berkonsultasi langsung dengan Tim EduA.', true);
  };

  const handleWaConsent = async (agree: boolean) => {
    if (sending) return;
    setSending(true);
    try {
      const res = await api.post('/management/chat/wa-consent', {
        visitor_token: visitorToken,
        agree,
      });
      if (Array.isArray(res.data?.messages)) {
        setMessages(res.data.messages);
      }
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorWa.trim()) return;
    localStorage.setItem(NAME_STORAGE_KEY, visitorName.trim());
    localStorage.setItem(WA_STORAGE_KEY, visitorWa.trim());
    setIdentityReady(true);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#0f2167] px-4 py-3 text-xs font-bold text-white shadow-[0_18px_36px_-12px_rgba(15,33,103,0.7)] transition hover:-translate-y-0.5 hover:bg-[#142d88] cursor-pointer"
        >
          <MessageCircle className="h-4 w-4 text-sky-300" />
          <span>Tanya CS EduA</span>
        </button>
      ) : (
        <div className="flex h-[510px] max-h-[82vh] w-[360px] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0f2167] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-white/15">
                {sessionStatus === 'waiting_admin' || sessionStatus === 'admin_replied' ? (
                  <Headset className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Bot className="h-4 w-4 text-sky-300" />
                )}
              </div>
              <div>
                <div className="text-xs font-extrabold">CS &amp; Asisten EduA</div>
                <div className="text-[10px] text-sky-200">
                  {sessionStatus === 'waiting_admin'
                    ? 'Menunggu balasan Admin EduA...'
                    : sessionStatus === 'admin_replied'
                      ? 'Terhubung dengan Admin EduA'
                      : sessionStatus === 'closed'
                        ? 'Sesi live chat telah selesai'
                        : 'AI Assistant Aktif · Online'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Tutup Chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages or Identity Gate */}
          {!identityReady && messages.length === 0 ? (
            <form onSubmit={handleSaveIdentity} className="flex-1 flex flex-col justify-center space-y-3 bg-slate-50 p-5 text-xs">
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-slate-900">Mulai Konsultasi EduA</div>
                <p className="text-[11.5px] leading-relaxed text-slate-600">
                  Silakan isi nama dan nomor WhatsApp Anda terlebih dahulu agar tim kami dapat menyapa dan membantu dengan tepat.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Contoh: Bapak Budi / Ibu Sari"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#142d88]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">No. HP / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={visitorWa}
                  onChange={(e) => setVisitorWa(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#142d88]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0f2167] py-2.5 text-xs font-bold text-white hover:bg-[#142d88]"
              >
                Mulai Chat →
              </button>
            </form>
          ) : (
          <>
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5 text-xs">
            {messages.length === 0 && (
              <div className="space-y-2.5">
                <div className="rounded-2xl rounded-tl-xs bg-white p-3 text-slate-700 shadow-xs border border-slate-100 leading-relaxed">
                  Halo Kak! Saya <strong>Asisten AI EduA Indonesia</strong>. Tanyakan seputar program, biaya, jadwal, atau tekan tombol di bawah untuk langsung chat dengan Admin.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_FAQS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#142d88] hover:bg-blue-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => {
              const isVisitor = m.sender === 'visitor';
              const isAdmin = m.sender === 'admin';
              return (
                <div key={m.id} className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed shadow-xs ${
                      isVisitor
                        ? 'rounded-tr-xs bg-[#0f2167] text-white'
                        : isAdmin
                          ? 'rounded-tl-xs border border-emerald-200 bg-emerald-50 text-slate-800'
                          : 'rounded-tl-xs border border-slate-200/80 bg-white text-slate-700'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide">
                      <span className="flex items-center gap-1">
                        {isVisitor ? (
                          <span className="text-sky-200">Anda</span>
                        ) : isAdmin ? (
                          <>
                            <Headset className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-700">Admin EduA</span>
                          </>
                        ) : (
                          <>
                            <Bot className="h-3 w-3 text-[#142d88]" />
                            <span className="text-[#142d88]">Asisten AI</span>
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyTo(m)}
                        className={`inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[9.5px] font-semibold transition ${
                          isVisitor ? 'text-sky-200 hover:bg-white/10' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                        title="Balas pesan ini"
                      >
                        <Reply className="h-2.5 w-2.5" /> Reply
                      </button>
                    </div>
                    {m.reply_to_text && (
                      <div
                        className={`mb-2 rounded-lg border-l-[3px] px-2.5 py-1.5 text-[10.5px] leading-snug ${
                          isVisitor
                            ? 'border-sky-300 bg-white/10 text-sky-100'
                            : 'border-[#142d88] bg-slate-100/90 text-slate-600'
                        }`}
                      >
                        <div className="font-bold opacity-90">{m.reply_to_sender || 'Pesan'}</div>
                        <div className="line-clamp-2 opacity-85">{m.reply_to_text}</div>
                      </div>
                    )}
                    {String(m.message || '').replace(/\*\*/g, '')}
                    {m.msg_type === 'wa_consent_request' && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-emerald-200/80 pt-2">
                        <button
                          type="button"
                          disabled={sending}
                          onClick={() => handleWaConsent(true)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Iya, Lanjut ke WA
                        </button>
                        <button
                          type="button"
                          disabled={sending}
                          onClick={() => handleWaConsent(false)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                          Tidak, Tetap di Web
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Footer Input */}
          <div className="border-t border-slate-200 bg-white p-2.5 space-y-2">
            {replyTo && (
              <div className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-[#0f2167] bg-slate-50 px-2.5 py-1.5 text-[11px]">
                <div className="min-w-0 truncate text-slate-600">
                  <span className="font-bold text-[#0f2167]">Membalas: </span>
                  {String(replyTo.message || '').replace(/\*\*/g, '')}
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="shrink-0 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {sessionStatus === 'closed' && (
              <div className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-center text-[10.5px] font-semibold text-slate-600">
                Sesi live chat telah diakhiri Admin. Ketik pesan jika ingin bertanya lagi.
              </div>
            )}
            {(sessionStatus === 'ai_mode' || sessionStatus === 'closed') && (
              <button
                type="button"
                disabled={sending}
                onClick={handleConnectTeam}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 py-1.5 text-[11px] font-bold text-[#142d88] hover:bg-blue-100 disabled:opacity-50"
              >
                <Headset className="h-3.5 w-3.5" /> Hubungkan ke Tim EduA
              </button>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input, false);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ketik pertanyaan..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#142d88] focus:bg-white"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0f2167] text-white hover:bg-[#142d88] disabled:opacity-50"
                aria-label="Kirim"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
          </>
          )}
        </div>
      )}
    </div>
  );
}
