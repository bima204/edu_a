import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import type { StatistikSettings, TentangSettings, VisiMisiSettings } from '@/types/site';

export function AdminProfileVisiMisi() {
  const { data, refreshSite } = useSite();
  const [tentang, setTentang] = useState<TentangSettings>(data.settings.tentang);
  const [visiMisi, setVisiMisi] = useState<VisiMisiSettings>(data.settings.visi_misi);
  const [statistik, setStatistik] = useState<StatistikSettings>(data.settings.statistik);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setTentang(data.settings.tentang);
    setVisiMisi(data.settings.visi_misi);
    setStatistik(data.settings.statistik);
  }, [data.settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await Promise.all([
        api.put('/admin/settings/tentang', tentang),
        api.put('/admin/settings/visi_misi', visiMisi),
        api.put('/admin/settings/statistik', statistik),
      ]);
      await refreshSite();
      setSavedMsg('Profil, Visi & Misi, serta Statistik berhasil disimpan!');
    } catch (err) {
      console.error(err);
      setSavedMsg('Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Profil, Visi & Misi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Perbarui cerita perusahaan, foto Tentang Kami, visi, poin-poin misi, dan angka statistik.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60 self-start"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
        </button>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Visi & Misi */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">Visi & Misi Perusahaan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Eyebrow</label>
            <input
              type="text"
              value={visiMisi.eyebrow}
              onChange={(e) => setVisiMisi({ ...visiMisi, eyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul Section</label>
            <input
              type="text"
              value={visiMisi.judulSection}
              onChange={(e) => setVisiMisi({ ...visiMisi, judulSection: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul Visi</label>
          <input
            type="text"
            value={visiMisi.visiJudul}
            onChange={(e) => setVisiMisi({ ...visiMisi, visiJudul: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm mb-3"
          />
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Isi Visi</label>
          <textarea
            rows={3}
            value={visiMisi.visiIsi}
            onChange={(e) => setVisiMisi({ ...visiMisi, visiIsi: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Poin-Poin Misi
            </label>
            <button
              type="button"
              onClick={() => setVisiMisi({ ...visiMisi, misiList: [...(visiMisi.misiList || []), ''] })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Misi
            </button>
          </div>
          {(visiMisi.misiList || []).map((m, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="w-7 h-9 rounded-lg bg-slate-100 text-xs font-bold text-slate-600 flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <textarea
                rows={2}
                value={m}
                onChange={(e) => {
                  const next = [...visiMisi.misiList];
                  next[idx] = e.target.value;
                  setVisiMisi({ ...visiMisi, misiList: next });
                }}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setVisiMisi({ ...visiMisi, misiList: visiMisi.misiList.filter((_, i) => i !== idx) })
                }
                className="p-2 rounded-lg text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tentang Kami */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">Tentang Kami</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Eyebrow</label>
            <input
              type="text"
              value={tentang.eyebrow}
              onChange={(e) => setTentang({ ...tentang, eyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul</label>
            <input
              type="text"
              value={tentang.judul}
              onChange={(e) => setTentang({ ...tentang, judul: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Foto Tentang Kami"
          value={tentang.gambarUrl}
          onChange={(url) => setTentang({ ...tentang, gambarUrl: url })}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Paragraf 1</label>
          <textarea
            rows={3}
            value={tentang.deskripsi}
            onChange={(e) => setTentang({ ...tentang, deskripsi: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Paragraf 2</label>
          <textarea
            rows={3}
            value={tentang.paragraf2}
            onChange={(e) => setTentang({ ...tentang, paragraf2: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Poin Keunggulan
            </label>
            <button
              type="button"
              onClick={() =>
                setTentang({ ...tentang, poinKeunggulan: [...(tentang.poinKeunggulan || []), ''] })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Poin
            </button>
          </div>
          {(tentang.poinKeunggulan || []).map((poin, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={poin}
                onChange={(e) => {
                  const next = [...tentang.poinKeunggulan];
                  next[idx] = e.target.value;
                  setTentang({ ...tentang, poinKeunggulan: next });
                }}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setTentang({
                    ...tentang,
                    poinKeunggulan: tentang.poinKeunggulan.filter((_, i) => i !== idx),
                  })
                }
                className="p-2 rounded-lg text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Statistik */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Statistik / Pencapaian</h2>
          <button
            type="button"
            onClick={() =>
              setStatistik({
                items: [...(statistik.items || []), { angka: '10+', label: 'Label Baru' }],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Angka
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(statistik.items || []).map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <input
                type="text"
                value={item.angka}
                onChange={(e) => {
                  const next = [...statistik.items];
                  next[idx] = { ...next[idx], angka: e.target.value };
                  setStatistik({ items: next });
                }}
                placeholder="45+"
                className="w-24 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm font-bold"
              />
              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...statistik.items];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setStatistik({ items: next });
                }}
                placeholder="Cabang Aktif"
                className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setStatistik({ items: statistik.items.filter((_, i) => i !== idx) })
                }
                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

export default AdminProfileVisiMisi;
