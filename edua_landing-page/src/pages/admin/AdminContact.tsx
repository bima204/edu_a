import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import type { CtaSettings, FooterSettings, KontakSettings } from '@/types/site';

export function AdminContact() {
  const { data, refreshSite } = useSite();
  const [kontak, setKontak] = useState<KontakSettings>(data.settings.kontak);
  const [cta, setCta] = useState<CtaSettings>(data.settings.cta);
  const [footer, setFooter] = useState<FooterSettings>(data.settings.footer);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setKontak(data.settings.kontak);
    setCta(data.settings.cta);
    setFooter(data.settings.footer);
  }, [data.settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await Promise.all([
        api.put('/admin/settings/kontak', kontak),
        api.put('/admin/settings/cta', cta),
        api.put('/admin/settings/footer', footer),
      ]);
      await refreshSite();
      setSavedMsg('Kontak, CTA Banner, dan Footer berhasil disimpan!');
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
            Kontak, CTA & Footer
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Atur informasi alamat, WhatsApp, media sosial, tombol CTA bawah, dan copyright footer.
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

      {/* CTA Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Banner Call-to-Action (CTA)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={cta.judul}
            onChange={(e) => setCta({ ...cta, judul: e.target.value })}
            placeholder="Judul CTA"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={cta.subjudul}
            onChange={(e) => setCta({ ...cta, subjudul: e.target.value })}
            placeholder="Subjudul CTA"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={cta.tombolTeks}
            onChange={(e) => setCta({ ...cta, tombolTeks: e.target.value })}
            placeholder="Teks Tombol"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={cta.tombolLink}
            onChange={(e) => setCta({ ...cta, tombolLink: e.target.value })}
            placeholder="Link (#kontak)"
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <input
              type="color"
              value={cta.tombolBg}
              onChange={(e) => setCta({ ...cta, tombolBg: e.target.value })}
              className="w-7 h-7 rounded"
            />
            <span>Warna BG</span>
          </label>
          <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <input
              type="color"
              value={cta.tombolText}
              onChange={(e) => setCta({ ...cta, tombolText: e.target.value })}
              className="w-7 h-7 rounded"
            />
            <span>Warna Teks</span>
          </label>
        </div>
      </div>

      {/* Kontak */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Informasi Kontak</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={kontak.judul}
            onChange={(e) => setKontak({ ...kontak, judul: e.target.value })}
            placeholder="Judul Section Kontak"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={kontak.jamOperasional}
            onChange={(e) => setKontak({ ...kontak, jamOperasional: e.target.value })}
            placeholder="Jam Operasional"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={kontak.email}
            onChange={(e) => setKontak({ ...kontak, email: e.target.value })}
            placeholder="Email"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={kontak.telepon}
            onChange={(e) => setKontak({ ...kontak, telepon: e.target.value })}
            placeholder="No. Telepon"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={kontak.whatsapp}
            onChange={(e) => setKontak({ ...kontak, whatsapp: e.target.value })}
            placeholder="Nomor WA (contoh: 6281234567890)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={kontak.alamat}
            onChange={(e) => setKontak({ ...kontak, alamat: e.target.value })}
            placeholder="Alamat Lengkap"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <textarea
          rows={2}
          value={kontak.subjudul}
          onChange={(e) => setKontak({ ...kontak, subjudul: e.target.value })}
          placeholder="Subjudul Kontak"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
        />

        <div className="pt-2">
          <h3 className="text-xs font-bold text-slate-600 uppercase mb-2.5">Media Sosial</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={kontak.instagram}
              onChange={(e) => setKontak({ ...kontak, instagram: e.target.value })}
              placeholder="URL Instagram"
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={kontak.facebook}
              onChange={(e) => setKontak({ ...kontak, facebook: e.target.value })}
              placeholder="URL Facebook"
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={kontak.youtube}
              onChange={(e) => setKontak({ ...kontak, youtube: e.target.value })}
              placeholder="URL YouTube"
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={kontak.linkedin}
              onChange={(e) => setKontak({ ...kontak, linkedin: e.target.value })}
              placeholder="URL LinkedIn"
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Footer</h2>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Footer</label>
          <textarea
            rows={2}
            value={footer.deskripsi}
            onChange={(e) => setFooter({ ...footer, deskripsi: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Teks Copyright</label>
          <input
            type="text"
            value={footer.copyright}
            onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
      </div>
    </form>
  );
}

export default AdminContact;
