import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';
import { useSite, DEFAULT_TEMA, applyThemeVariables } from '@/services/siteContext';
import type { TemaSettings } from '@/types/site';

const PRESETS: Array<{ name: string; tema: TemaSettings }> = [
  {
    name: 'EduA Default',
    tema: DEFAULT_TEMA,
  },
  {
    name: 'Ocean Teal',
    tema: {
      primaryColor: '#0284c7',
      primaryDark: '#0369a1',
      accentColor: '#f97316',
      btnStart: '#0369a1',
      btnEnd: '#0ea5e9',
      btnText: '#ffffff',
      waveLeft: '#cffafe',
      waveRight: '#ffedd5',
    },
  },
  {
    name: 'Emerald Edu',
    tema: {
      primaryColor: '#059669',
      primaryDark: '#047857',
      accentColor: '#e11d48',
      btnStart: '#047857',
      btnEnd: '#10b981',
      btnText: '#ffffff',
      waveLeft: '#d1fae5',
      waveRight: '#ffe4e6',
    },
  },
  {
    name: 'Royal Indigo',
    tema: {
      primaryColor: '#4f46e5',
      primaryDark: '#3730a3',
      accentColor: '#ec4899',
      btnStart: '#3730a3',
      btnEnd: '#6366f1',
      btnText: '#ffffff',
      waveLeft: '#e0e7ff',
      waveRight: '#fce7f3',
    },
  },
];

export function AdminTheme() {
  const { data, refreshSite } = useSite();
  const [tema, setTema] = useState<TemaSettings>(data.settings.tema || DEFAULT_TEMA);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setTema(data.settings.tema || DEFAULT_TEMA);
  }, [data.settings.tema]);

  function updateField(key: keyof TemaSettings, val: string) {
    const next = { ...tema, [key]: val };
    setTema(next);
    applyThemeVariables(next);
  }

  async function handleSave() {
    setSaving(true);
    setSavedMsg(null);
    try {
      await api.put('/admin/settings/tema', tema);
      await refreshSite();
      setSavedMsg('Warna & tema berhasil disimpan dan diterapkan!');
    } catch (err) {
      console.error(err);
      setSavedMsg('Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  }

  const fields: Array<{ key: keyof TemaSettings; label: string; desc: string }> = [
    { key: 'primaryColor', label: 'Warna Utama', desc: 'Dipakai untuk teks aksen, badge, dan ikon.' },
    { key: 'primaryDark', label: 'Warna Utama Gelap', desc: 'Dipakai pada judul penting & huruf A logo.' },
    { key: 'accentColor', label: 'Warna Aksen (Merah Edu)', desc: 'Dipakai pada kata Edu dan aksen pendukung.' },
    { key: 'btnStart', label: 'Gradasi Tombol (Awal)', desc: 'Warna kiri pada tombol utama.' },
    { key: 'btnEnd', label: 'Gradasi Tombol (Akhir)', desc: 'Warna kanan pada tombol utama.' },
    { key: 'btnText', label: 'Warna Teks Tombol', desc: 'Warna teks & panah pada tombol utama.' },
    { key: 'waveLeft', label: 'Gelombang & Glow Kiri', desc: 'Warna lembut latar hero sisi kiri.' },
    { key: 'waveRight', label: 'Gelombang & Glow Kanan', desc: 'Warna lembut latar hero sisi kanan.' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Warna & Tema</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ubah warna utama, tombol, aksen brand, dan gradasi gelombang secara langsung.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTema(DEFAULT_TEMA);
              applyThemeVariables(DEFAULT_TEMA);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Tema'}</span>
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Presets */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          Preset Tema Cepat
        </h2>
        <div className="flex flex-wrap gap-3">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setTema(p.tema);
                applyThemeVariables(p.tema);
              }}
              className="flex items-center gap-2.5 px-4 py-2 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-white transition-all text-xs font-semibold text-slate-700"
            >
              <span className="flex -space-x-1">
                <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: p.tema.btnStart }} />
                <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: p.tema.btnEnd }} />
                <span className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: p.tema.accentColor }} />
              </span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview */}
      <div
        className="rounded-3xl p-6 sm:p-8 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-6"
        style={{
          background: `linear-gradient(120deg, ${tema.waveLeft}88 0%, #ffffff 55%, ${tema.waveRight}88 100%)`,
        }}
      >
        <div>
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color: tema.primaryColor }}>
            PREVIEW LANGSUNG
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">
            Masuk ke <span style={{ color: tema.accentColor }}>Edu</span>
            <span style={{ color: tema.primaryDark }}>A</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Perubahan warna langsung terlihat pada tombol dan latar ini.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold shadow-md"
          style={{
            background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
            color: tema.btnText,
          }}
        >
          <span>Masuk</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Color Pickers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.key} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-4">
            <input
              type="color"
              value={tema[f.key]}
              onChange={(e) => updateField(f.key, e.target.value)}
              className="w-12 h-12 rounded-xl border border-slate-200 cursor-pointer shrink-0 p-0.5 bg-white"
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-slate-900">{f.label}</div>
              <div className="text-xs text-slate-500">{f.desc}</div>
              <input
                type="text"
                value={tema[f.key]}
                onChange={(e) => updateField(f.key, e.target.value)}
                className="mt-1.5 w-28 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminTheme;
