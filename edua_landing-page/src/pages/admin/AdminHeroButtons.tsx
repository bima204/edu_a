import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import type { HeroSettings, TombolSettings, UmumSettings } from '@/types/site';

export function AdminHeroButtons() {
  const { data, refreshSite } = useSite();
  const [umum, setUmum] = useState<UmumSettings>(data.settings.umum);
  const [hero, setHero] = useState<HeroSettings>(data.settings.hero);
  const [tombol, setTombol] = useState<TombolSettings>(data.settings.tombol);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setUmum(data.settings.umum);
    setHero(data.settings.hero);
    setTombol(data.settings.tombol);
  }, [data.settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await Promise.all([
        api.put('/admin/settings/umum', umum),
        api.put('/admin/settings/hero', hero),
        api.put('/admin/settings/tombol', tombol),
      ]);
      await refreshSite();
      setSavedMsg('Hero, Logo, dan Tombol berhasil disimpan!');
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hero, Logo & Tombol</h1>
          <p className="text-sm text-slate-500 mt-1">
            Atur identitas brand, foto hero, teks banner utama, badge fitur, serta warna & tautan tombol.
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

      {/* Brand & Logo */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">Identitas & Logo Brand</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Brand</label>
            <input
              type="text"
              value={umum.namaBrand}
              onChange={(e) => setUmum({ ...umum, namaBrand: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tagline Singkat</label>
            <input
              type="text"
              value={umum.tagline}
              onChange={(e) => setUmum({ ...umum, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>
        <ImageUploadField
          label="Logo Website (Opsional)"
          value={umum.logoUrl}
          onChange={(url) => setUmum({ ...umum, logoUrl: url })}
          helper="Biarkan kosong untuk menggunakan logo vektor EduA Indonesia bawaan."
        />
      </div>

      {/* Hero Content */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900">Konten Hero Banner</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Eyebrow / Label Atas</label>
            <input
              type="text"
              value={hero.eyebrow}
              onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tampilan Kartu Kanan</label>
            <select
              value={hero.modeKartuKanan}
              onChange={(e) => setHero({ ...hero, modeKartuKanan: e.target.value as 'preview' | 'gambar' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              <option value="preview">Kartu Preview Login (Sesuai Screenshot)</option>
              <option value="gambar">Foto Hero Upload</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul Utama</label>
          <input
            type="text"
            value={hero.judul}
            onChange={(e) => setHero({ ...hero, judul: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subjudul / Deskripsi Hero</label>
          <textarea
            rows={3}
            value={hero.subjudul}
            onChange={(e) => setHero({ ...hero, subjudul: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <ImageUploadField
          label="Foto Hero (Tampil jika mode Kartu Kanan = Foto Hero Upload)"
          value={hero.gambarHeroUrl}
          onChange={(url) => setHero({ ...hero, gambarHeroUrl: url })}
        />

        {/* Pill Badges */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Badge Pill Keunggulan (dengan ceklis hijau)
            </label>
            <button
              type="button"
              onClick={() => setHero({ ...hero, badgeList: [...(hero.badgeList || []), ''] })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Badge
            </button>
          </div>
          {(hero.badgeList || []).map((badge, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={badge}
                onChange={(e) => {
                  const next = [...hero.badgeList];
                  next[idx] = e.target.value;
                  setHero({ ...hero, badgeList: next });
                }}
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() => setHero({ ...hero, badgeList: hero.badgeList.filter((_, i) => i !== idx) })}
                className="p-2 rounded-lg text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tombol Navbar & CTA */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
        <h2 className="text-base font-bold text-slate-900">Pengaturan Tombol (Navbar & Hero)</h2>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="text-xs font-bold text-slate-600 uppercase">Tombol Navbar (Kanan Atas)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Teks Tombol"
              value={tombol.navTeks}
              onChange={(e) => setTombol({ ...tombol, navTeks: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Link (/admin/login)"
              value={tombol.navLink}
              onChange={(e) => setTombol({ ...tombol, navLink: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
              <input
                type="color"
                value={tombol.navBg}
                onChange={(e) => setTombol({ ...tombol, navBg: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer"
              />
              <span>Warna BG</span>
            </label>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
              <input
                type="color"
                value={tombol.navText}
                onChange={(e) => setTombol({ ...tombol, navText: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer"
              />
              <span>Warna Teks</span>
            </label>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase">Tombol Utama Hero</span>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={tombol.ctaUtamaTampil}
                onChange={(e) => setTombol({ ...tombol, ctaUtamaTampil: e.target.checked })}
              />
              Tampilkan
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Teks Tombol Utama"
              value={tombol.ctaUtamaTeks}
              onChange={(e) => setTombol({ ...tombol, ctaUtamaTeks: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Link (#kontak atau https://...)"
              value={tombol.ctaUtamaLink}
              onChange={(e) => setTombol({ ...tombol, ctaUtamaLink: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Warna gradasi tombol utama mengikuti menu <strong>Warna & Tema</strong>.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 uppercase">Tombol Sekunder Hero</span>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={tombol.ctaSekunderTampil}
                onChange={(e) => setTombol({ ...tombol, ctaSekunderTampil: e.target.checked })}
              />
              Tampilkan
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Teks Tombol Sekunder"
              value={tombol.ctaSekunderTeks}
              onChange={(e) => setTombol({ ...tombol, ctaSekunderTeks: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Link (#fitur)"
              value={tombol.ctaSekunderLink}
              onChange={(e) => setTombol({ ...tombol, ctaSekunderLink: e.target.value })}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
              <input
                type="color"
                value={tombol.ctaSekunderBg}
                onChange={(e) => setTombol({ ...tombol, ctaSekunderBg: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer"
              />
              <span>Background</span>
            </label>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
              <input
                type="color"
                value={tombol.ctaSekunderText}
                onChange={(e) => setTombol({ ...tombol, ctaSekunderText: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer"
              />
              <span>Teks</span>
            </label>
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
              <input
                type="color"
                value={tombol.ctaSekunderBorder}
                onChange={(e) => setTombol({ ...tombol, ctaSekunderBorder: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer"
              />
              <span>Garis Tepi</span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}

export default AdminHeroButtons;
