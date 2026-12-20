import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import { AVAILABLE_ICONS, IconRenderer } from '@/components/common/IconRenderer';
import type { FiturItem } from '@/types/site';

const EMPTY_FORM = {
  judul: '',
  deskripsi: '',
  ikon: 'CheckCircle2',
  kategori: 'Fitur',
  warna_badge: '#1e40af',
  urutan: 0,
  status_aktif: 1,
};

export function AdminFeatures() {
  const { refreshSite } = useSite();
  const [items, setItems] = useState<FiturItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadItems() {
    const res = await api.get('/admin/features');
    if (res.data?.success) setItems(res.data.data);
  }

  useEffect(() => {
    loadItems().catch(console.error);
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, urutan: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(item: FiturItem) {
    setEditingId(item.id);
    setForm({
      judul: item.judul,
      deskripsi: item.deskripsi,
      ikon: item.ikon,
      kategori: item.kategori,
      warna_badge: item.warna_badge,
      urutan: item.urutan,
      status_aktif: item.status_aktif,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/features/${editingId}`, form);
        setMsg('Fitur berhasil diperbarui.');
      } else {
        await api.post('/admin/features', form);
        setMsg('Fitur baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      await loadItems();
      await refreshSite();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Hapus fitur ini?')) return;
    await api.delete(`/admin/features/${id}`);
    setMsg('Fitur berhasil dihapus.');
    await loadItems();
    await refreshSite();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Fitur & Layanan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola kartu fitur & layanan yang tampil pada halaman utama EduA Indonesia.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Fitur</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between ${
              !item.status_aktif ? 'opacity-60' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: `${item.warna_badge}18`,
                    color: item.warna_badge,
                  }}
                >
                  <IconRenderer name={item.ikon} className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  #{item.urutan} · {item.kategori}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{item.judul}</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.deskripsi}</p>
            </div>
            <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Fitur' : 'Tambah Fitur Baru'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul *</label>
                <input
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi *</label>
                <textarea
                  required
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ikon</label>
                  <select
                    value={form.ikon}
                    onChange={(e) => setForm({ ...form, ikon: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  >
                    {AVAILABLE_ICONS.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <input
                    type="color"
                    value={form.warna_badge}
                    onChange={(e) => setForm({ ...form, warna_badge: e.target.value })}
                    className="w-6 h-6 rounded"
                  />
                  <span>Warna</span>
                </label>
                <div>
                  <input
                    type="number"
                    value={form.urutan}
                    onChange={(e) => setForm({ ...form, urutan: Number(e.target.value) })}
                    placeholder="Urutan"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(form.status_aktif)}
                    onChange={(e) => setForm({ ...form, status_aktif: e.target.checked ? 1 : 0 })}
                  />
                  <span>Aktif</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminFeatures;
