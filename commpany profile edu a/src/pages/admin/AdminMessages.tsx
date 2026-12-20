import React, { useEffect, useState } from 'react';
import { Mail, Check, Trash2 } from 'lucide-react';
import api from '@/services/api';
import type { PesanItem } from '@/types/site';

export function AdminMessages() {
  const [messages, setMessages] = useState<PesanItem[]>([]);

  async function loadMessages() {
    const res = await api.get('/admin/messages');
    if (res.data?.success) setMessages(res.data.data);
  }

  useEffect(() => {
    loadMessages().catch(console.error);
  }, []);

  async function toggleRead(item: PesanItem) {
    await api.patch(`/admin/messages/${item.id}/read`, { sudah_dibaca: item.sudah_dibaca ? 0 : 1 });
    await loadMessages();
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Hapus pesan ini?')) return;
    await api.delete(`/admin/messages/${id}`);
    await loadMessages();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pesan Masuk</h1>
        <p className="text-sm text-slate-500 mt-1">
          Daftar pesan yang dikirim pengunjung melalui formulir kontak landing page.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-14 text-center">
          <Mail className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Belum ada pesan masuk.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-2xl p-5 border shadow-xs ${
                m.sudah_dibaca ? 'border-slate-200/80' : 'border-blue-300 bg-blue-50/20'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-bold text-slate-900">{m.nama}</span>
                    {!m.sudah_dibaca && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                        Baru
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      · {new Date(m.dibuat_pada).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {m.email} {m.telepon ? `· ${m.telepon}` : ''}
                  </div>
                  {m.subjek && (
                    <div className="text-xs font-bold text-slate-700 mt-2">Subjek: {m.subjek}</div>
                  )}
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">
                    {m.pesan}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{m.sudah_dibaca ? 'Tandai Baru' : 'Sudah Dibaca'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminMessages;
