import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, CheckCircle2, X, Image as ImageIcon } from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import type { GaleriItem } from '@/types/site';

export function AdminGallery() {
  const { refreshSite } = useSite();
  const [items, setItems] = useState<GaleriItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState('Kegiatan');
  const [deskripsi, setDeskripsi] = useState('');
  const [urlGambar, setUrlGambar] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadItems() {
    const res = await api.get('/admin/gallery');
    if (res.data?.success) setItems(res.data.data);
  }

  useEffect(() => {
    loadItems().catch(console.error);
  }, []);

  function openAdd() {
    setJudul('');
    setKategori('Kegiatan');
    setDeskripsi('');
    setUrlGambar('');
    setFile(null);
    setPreview(null);
    setModalOpen(true);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file && !urlGambar.trim()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('judul', judul);
      fd.append('kategori', kategori);
      fd.append('deskripsi', deskripsi);
      if (file) {
        fd.append('image', file);
      } else {
        fd.append('url_gambar', urlGambar.trim());
      }
      await api.post('/admin/gallery', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setModalOpen(false);
      setMsg('Foto berhasil ditambahkan ke galeri!');
      await loadItems();
      await refreshSite();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Hapus foto ini dari galeri?')) return;
    await api.delete(`/admin/gallery/${id}`);
    setMsg('Foto berhasil dihapus.');
    await loadItems();
    await refreshSite();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Galeri Foto</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload, atur kategori, dan hapus foto dokumentasi kegiatan perusahaan.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Foto</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-14 text-center">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Belum ada foto galeri. Klik "Upload Foto" untuk menambahkan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
              <div className="aspect-[16/10] bg-slate-100">
                <img src={item.url_gambar} alt={item.judul} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase text-blue-600">{item.kategori}</span>
                  <h3 className="text-sm font-bold text-slate-900 truncate">{item.judul}</h3>
                  {item.deskripsi && (
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.deskripsi}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 shrink-0"
                  title="Hapus Foto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">Upload Foto Galeri</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50 transition-colors">
                {preview ? (
                  <img src={preview} alt="Preview" className="max-h-44 mx-auto rounded-xl object-contain" />
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-8 h-8 text-blue-600 mx-auto" />
                    <div className="text-sm font-semibold text-slate-700">Pilih Foto dari Perangkat</div>
                    <div className="text-xs text-slate-400">JPG, PNG, WEBP maks 5 MB</div>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Atau URL Gambar</label>
                <input
                  type="text"
                  value={urlGambar}
                  onChange={(e) => setUrlGambar(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Foto *</label>
                  <input
                    type="text"
                    required
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Caption / Deskripsi</label>
                <textarea
                  rows={2}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || (!file && !urlGambar.trim())}
                  className="px-5 py-2 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
                >
                  {saving ? 'Mengunggah...' : 'Simpan Foto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminGallery;
