import React, { useState } from 'react';
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Image as ImageIcon,
  Power,
} from 'lucide-react';
import { DEFAULT_TEMA } from '@/services/siteContext';
import { useVisualCms } from '@/pages/admin/visualCmsContext';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { AVAILABLE_ICONS } from '@/components/common/IconRenderer';
import { EUDA_ICON_NAMES } from '@/components/euda/ui/Icon';
import type { TemaSettings } from '@/types/site';

export type SectionId =
  | 'umum'
  | 'tema'
  | 'header'
  | 'hero'
  | 'tombol'
  | 'statistik'
  | 'logo_klien'
  | 'program'
  | 'keunggulan'
  | 'tentang'
  | 'visi_misi'
  | 'tutor_ulasan'
  | 'galeri'
  | 'cta'
  | 'kontak'
  | 'footer';

export const SECTION_IDS: SectionId[] = [
  'umum',
  'tema',
  'header',
  'hero',
  'tombol',
  'statistik',
  'logo_klien',
  'program',
  'keunggulan',
  'tentang',
  'visi_misi',
  'tutor_ulasan',
  'galeri',
  'cta',
  'kontak',
  'footer',
];

export const SECTION_META: Record<SectionId, { label: string; description: string }> = {
  umum: {
    label: 'Brand & Logo',
    description: 'Atur nama brand, tagline, logo, dan teks aksesibilitas yang tampil di seluruh halaman.',
  },
  tema: {
    label: 'Warna & Tema',
    description: 'Pilih preset tema atau atur warna utama, tombol, aksen, dan glow latar.',
  },
  header: {
    label: 'Header & Navigasi',
    description: 'Kelola menu navigasi, label tombol masuk/menu, dan tautannya.',
  },
  hero: {
    label: 'Hero',
    description: 'Atur teks banner utama, form konsultasi, badge, dan konten galeri hero.',
  },
  tombol: {
    label: 'Tombol & Link',
    description: 'Atur teks, link, warna, dan visibilitas tombol navbar serta CTA hero.',
  },
  statistik: {
    label: 'Statistik',
    description: 'Kelola angka pencapaian dan label yang tampil di strip statistik.',
  },
  logo_klien: {
    label: 'Logo Klien & Alumni',
    description: 'Atur judul, catatan, dan daftar brand/institusi yang ditampilkan di bawah hero.',
  },
  program: {
    label: 'Program Belajar',
    description: 'Kelola tab program, gambar, tags, tombol WhatsApp, dan kartu keunggulan tiap program.',
  },
  keunggulan: {
    label: 'Keunggulan & Fitur',
    description: 'Kelola copy section keunggulan, bento visual, katalog program, dan kartu fitur tambahan.',
  },
  tentang: {
    label: 'Tentang Kami',
    description: 'Atur cerita perusahaan, foto, avatar dekoratif, label orbit, rating, dan poin keunggulan.',
  },
  visi_misi: {
    label: 'Visi & Misi',
    description: 'Perbarui visi, misi, label badge, dan daftar poin misi perusahaan.',
  },
  tutor_ulasan: {
    label: 'Tutor & Ulasan',
    description: 'Atur seluruh salinan section tutor dan ulasan siswa.',
  },
  galeri: {
    label: 'Galeri',
    description: 'Atur copy section galeri, upload/ganti foto, caption, urutan, dan status tampil.',
  },
  cta: {
    label: 'Banner CTA',
    description: 'Atur banner ajakan di bawah section serta teks, link, WhatsApp, dan warna tombolnya.',
  },
  kontak: {
    label: 'Kontak',
    description: 'Atur data kontak, langkah pendaftaran, label & opsi formulir, feedback, dan aside WhatsApp.',
  },
  footer: {
    label: 'Footer',
    description: 'Atur deskripsi, copyright, judul kolom, daftar tautan halaman & portal, serta link kembali ke atas.',
  },
};

const THEME_PRESETS: Array<{ name: string; tema: TemaSettings }> = [
  { name: 'EduA Default', tema: DEFAULT_TEMA },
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

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25';

function Field({
  label,
  helper,
  children,
}: {
  label: string;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
      {children}
      {helper && <p className="text-[11px] text-slate-500 mt-1">{helper}</p>}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  helper,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  helper?: string;
  type?: string;
}) {
  return (
    <Field label={label} helper={helper}>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
    </Field>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  helper,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  helper?: string;
}) {
  return (
    <Field label={label} helper={helper}>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
    </Field>
  );
}

function ColorInput({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  helper?: string;
}) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#142d88';
  return (
    <Field label={label} helper={helper}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safe}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer bg-white p-0.5 shrink-0"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono"
        />
      </div>
    </Field>
  );
}

function ListEditor({
  label,
  items,
  onChange,
  addLabel = 'Tambah Item',
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
  multiline?: boolean;
}) {
  const list = items || [];
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>
        <button
          type="button"
          onClick={() => onChange([...list, ''])}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <Plus className="w-3.5 h-3.5" /> {addLabel}
        </button>
      </div>
      {list.length === 0 && (
        <p className="text-[11px] text-slate-400 italic">Belum ada item. Klik "{addLabel}".</p>
      )}
      {list.map((item, idx) => (
        <div key={idx} className="flex items-start gap-2">
          {multiline ? (
            <textarea
              rows={2}
              value={item}
              onChange={(e) => {
                const next = [...list];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          ) : (
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...list];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          )}
          <button
            type="button"
            onClick={() => onChange(list.filter((_, i) => i !== idx))}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 shrink-0"
            title="Hapus"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function ObjectListEditor<T>({
  label,
  items,
  onChange,
  createItem,
  addLabel = 'Tambah Item',
  renderItem,
  summaryLabel,
}: {
  label: string;
  items: T[];
  onChange: (next: T[]) => void;
  createItem: () => T;
  addLabel?: string;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  summaryLabel?: (item: T, index: number) => string;
}) {
  const list = items || [];
  const [openIndex, setOpenIndex] = useState<number | null>(list.length === 1 ? 0 : null);

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
    setOpenIndex(to);
  };

  const removeItem = (index: number) => {
    onChange(list.filter((_, i) => i !== index));
    setOpenIndex(null);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>
        <button
          type="button"
          onClick={() => {
            const next = [...list, createItem()];
            onChange(next);
            setOpenIndex(next.length - 1);
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <Plus className="w-3.5 h-3.5" /> {addLabel}
        </button>
      </div>
      {list.length === 0 && (
        <p className="text-[11px] text-slate-400 italic">Belum ada item. Klik "{addLabel}".</p>
      )}
      {list.map((item, idx) => {
        const open = openIndex === idx;
        return (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 py-2.5">
              <button
                type="button"
                onClick={() => setOpenIndex(open ? null : idx)}
                className="flex-1 min-w-0 flex items-center gap-2 text-left"
              >
                {open ? (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span className="text-[11px] font-bold text-slate-500 shrink-0">
                  #{idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-800 truncate">
                  {summaryLabel ? summaryLabel(item, idx) : ''}
                </span>
              </button>
              <button
                type="button"
                title="Naikkan urutan"
                disabled={idx === 0}
                onClick={() => moveItem(idx, idx - 1)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-white disabled:opacity-30"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Turunkan urutan"
                disabled={idx === list.length - 1}
                onClick={() => moveItem(idx, idx + 1)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-white disabled:opacity-30"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Hapus item"
                onClick={() => removeItem(idx)}
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {open && (
              <div className="p-3.5 pt-0 space-y-3">
                {renderItem(
                  item,
                  (patch) => {
                    const next = [...list];
                    next[idx] = { ...item, ...patch };
                    onChange(next);
                  },
                  idx,
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ColorSelectIcon({
  label,
  value,
  onChange,
  options,
  helper,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  helper?: string;
}) {
  return (
    <Field label={label} helper={helper}>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {!options.includes(value || '') && <option value={value || ''}>{value || '—'}</option>}
        {options.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}

function GroupPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
      <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">{title}</p>
      {children}
    </div>
  );
}

export function VisualSectionEditor({
  section,
  embedded = false,
}: {
  section: SectionId;
  embedded?: boolean;
}) {
  const {
    loading,
    saving,
    settings,
    fitur,
    galeri,
    tutors,
    reviews,
    dirty,
    output,
    patchSection,
    setKodeAktif,
    addFitur,
    updateFitur,
    removeFitur,
    addGaleri,
    updateGaleri,
    removeGaleri,
    addTutor,
    updateTutor,
    removeTutor,
    addReview,
    updateReview,
    removeReview,
    handleReset,
    handleSave,
  } = useVisualCms();
  const [expandedFitur, setExpandedFitur] = useState<number | null>(null);
  const [expandedGaleri, setExpandedGaleri] = useState<number | null>(null);
  const [expandedTutor, setExpandedTutor] = useState<number | null>(null);
  const [expandedReview, setExpandedReview] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
        Memuat Studio Visual CMS...
      </div>
    );
  }

  const sectionMeta = SECTION_META[section];

  function handleAddFitur() {
    const id = addFitur();
    setExpandedFitur(id);
  }

  function handleAddGaleri() {
    const id = addGaleri();
    setExpandedGaleri(id);
  }

  function handleAddTutor() {
    const id = addTutor();
    setExpandedTutor(id);
  }

  function handleAddReview() {
    const id = addReview();
    setExpandedReview(id);
  }

  function renderSection() {
    switch (section) {
      case 'umum':
        return (
          <div className="space-y-4">
            <TextInput
              label="Nama Brand"
              value={settings.umum.namaBrand}
              onChange={(v) => patchSection('umum', { namaBrand: v })}
            />
            <TextInput
              label="Tagline Singkat"
              value={settings.umum.tagline}
              onChange={(v) => patchSection('umum', { tagline: v })}
            />
            <ImageUploadField
              label="Logo Website (Opsional)"
              value={settings.umum.logoUrl}
              onChange={(url) => patchSection('umum', { logoUrl: url })}
              helper="Biarkan kosong untuk tampil sebagai teks nama brand."
            />
            <ImageUploadField
              label="Favicon / Ikon Tab Browser (Opsional)"
              value={settings.umum.faviconUrl || ''}
              onChange={(url) => patchSection('umum', { faviconUrl: url })}
              helper="Ikon kecil di tab browser."
            />
            <TextInput
              label="Teks Skip Link Aksesibilitas"
              value={settings.umum.skipLinkTeks}
              onChange={(v) => patchSection('umum', { skipLinkTeks: v })}
              helper="Tampil saat pengguna menekan Tab pertama kali di landing page."
            />
          </div>
        );

      case 'tema':
        return (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                Preset Tema Cepat
              </p>
              <div className="flex flex-wrap gap-2">
                {THEME_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => patchSection('tema', p.tema)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-white text-xs font-semibold text-slate-700"
                  >
                    <span className="flex -space-x-1">
                      <span
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: p.tema.btnStart }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: p.tema.btnEnd }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: p.tema.accentColor }}
                      />
                    </span>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  { key: 'primaryColor', label: 'Warna Utama' },
                  { key: 'primaryDark', label: 'Warna Utama Gelap' },
                  { key: 'accentColor', label: 'Warna Aksen' },
                  { key: 'btnStart', label: 'Tombol Gradasi Awal' },
                  { key: 'btnEnd', label: 'Tombol Gradasi Akhir' },
                  { key: 'btnText', label: 'Warna Teks Tombol' },
                  { key: 'waveLeft', label: 'Glow Latar Kiri' },
                  { key: 'waveRight', label: 'Glow Latar Kanan' },
                ] as Array<{ key: keyof TemaSettings; label: string }>
              ).map((f) => (
                <ColorInput
                  key={f.key}
                  label={f.label}
                  value={settings.tema[f.key]}
                  onChange={(v) => patchSection('tema', { [f.key]: v } as Partial<TemaSettings>)}
                />
              ))}
            </div>
          </div>
        );

      case 'header':
        return (
          <div className="space-y-4">
            <GroupPanel title="Tombol & Label Header">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Teks Tombol Masuk"
                  value={settings.header.loginTeks}
                  onChange={(v) => patchSection('header', { loginTeks: v })}
                />
                <TextInput
                  label="Link Tombol Masuk"
                  value={settings.header.loginLink}
                  onChange={(v) => patchSection('header', { loginLink: v })}
                />
                <TextInput
                  label="Teks Tombol Buka Menu (Mobile)"
                  value={settings.header.menuBukaTeks}
                  onChange={(v) => patchSection('header', { menuBukaTeks: v })}
                />
                <TextInput
                  label="Teks Tombol Tutup Menu (Mobile)"
                  value={settings.header.menuTutupTeks}
                  onChange={(v) => patchSection('header', { menuTutupTeks: v })}
                />
              </div>
            </GroupPanel>
            <ObjectListEditor
              label="Menu Navigasi"
              items={settings.header.navItems || []}
              onChange={(next) => patchSection('header', { navItems: next })}
              createItem={() => ({ label: 'Menu Baru', href: '#' })}
              addLabel="Tambah Menu"
              summaryLabel={(item) => `${item.label || 'Tanpa label'} → ${item.href || '-'}`}
              renderItem={(item, update) => (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TextInput
                    label="Label Menu"
                    value={item.label}
                    onChange={(v) => update({ label: v })}
                  />
                  <TextInput
                    label="Link / Anchor"
                    value={item.href}
                    onChange={(v) => update({ href: v })}
                    placeholder="#program"
                  />
                </div>
              )}
            />
          </div>
        );

      case 'hero':
        return (
          <div className="space-y-4">
            <GroupPanel title="Judul & Subjudul Hero">
              <TextInput
                label="Eyebrow / Label Atas"
                value={settings.hero.eyebrow}
                onChange={(v) => patchSection('hero', { eyebrow: v })}
              />
              <TextInput
                label="Judul Utama"
                value={settings.hero.judul}
                onChange={(v) => patchSection('hero', { judul: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Kata Penghubung Sebelum Nama Brand"
                  value={settings.hero.kataPenghubung}
                  onChange={(v) => patchSection('hero', { kataPenghubung: v })}
                  helper='Contoh: "bersama". Kosongkan bila tidak ingin menampilkan kata penghubung.'
                />
                <TextInput
                  label="Teks Rating Singkat"
                  value={settings.hero.ratingTeks}
                  onChange={(v) => patchSection('hero', { ratingTeks: v })}
                />
              </div>
              <TextArea
                label="Subjudul / Deskripsi Hero"
                value={settings.hero.subjudul}
                onChange={(v) => patchSection('hero', { subjudul: v })}
              />
            </GroupPanel>

            <GroupPanel title="Form Konsultasi WhatsApp">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Label Nama (Pembaca Layar)"
                  value={settings.hero.labelNama}
                  onChange={(v) => patchSection('hero', { labelNama: v })}
                />
                <TextInput
                  label="Placeholder Nama"
                  value={settings.hero.placeholderNama}
                  onChange={(v) => patchSection('hero', { placeholderNama: v })}
                />
                <TextInput
                  label="Teks Tombol Konsultasi"
                  value={settings.hero.tombolKonsultasiTeks}
                  onChange={(v) => patchSection('hero', { tombolKonsultasiTeks: v })}
                />
              </div>
              <TextArea
                label="Pesan WhatsApp Konsultasi"
                value={settings.hero.waPesanKonsultasi}
                onChange={(v) => patchSection('hero', { waPesanKonsultasi: v })}
                rows={2}
                helper="Teks ini otomatis ditambahkan setelah nama pengunjung saat membuka WhatsApp."
              />
            </GroupPanel>

            <GroupPanel title="Badge & Keterangan Galeri Hero">
              <ListEditor
                label="Badge Pill Keunggulan"
                items={settings.hero.badgeList}
                onChange={(next) => patchSection('hero', { badgeList: next })}
                addLabel="Tambah Badge"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Galeri Hero"
                  value={settings.hero.galeriJudul}
                  onChange={(v) => patchSection('hero', { galeriJudul: v })}
                  helper="Gunakan {brand} untuk menampilkan nama brand."
                />
                <TextInput
                  label="Teks Petunjuk Galeri"
                  value={settings.hero.galeriHint}
                  onChange={(v) => patchSection('hero', { galeriHint: v })}
                />
              </div>
            </GroupPanel>

            <GroupPanel title="Kartu Kanan / Foto Hero (Template & Login)">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Mode Kartu Kanan">
                  <select
                    value={settings.hero.modeKartuKanan}
                    onChange={(e) =>
                      patchSection('hero', {
                        modeKartuKanan: e.target.value as 'preview' | 'gambar',
                      })
                    }
                    className={inputCls}
                  >
                    <option value="preview">Kartu Preview</option>
                    <option value="gambar">Foto Hero Upload</option>
                  </select>
                </Field>
                <TextInput
                  label="Judul Kartu Preview"
                  value={settings.hero.judulKartuPreview}
                  onChange={(v) => patchSection('hero', { judulKartuPreview: v })}
                />
                <TextInput
                  label="Subjudul Kartu Preview"
                  value={settings.hero.subjudulKartuPreview}
                  onChange={(v) => patchSection('hero', { subjudulKartuPreview: v })}
                />
              </div>
              <ImageUploadField
                label="Foto Hero"
                value={settings.hero.gambarHeroUrl}
                onChange={(url) => patchSection('hero', { gambarHeroUrl: url })}
                helper="Dipakai pada halaman login dan template kode lanjutan."
              />
            </GroupPanel>
          </div>
        );

      case 'tombol':
        return (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <p className="text-xs font-bold text-slate-600 uppercase">Tombol Navbar (Kanan Atas)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Teks Tombol"
                  value={settings.tombol.navTeks}
                  onChange={(v) => patchSection('tombol', { navTeks: v })}
                />
                <TextInput
                  label="Link"
                  value={settings.tombol.navLink}
                  onChange={(v) => patchSection('tombol', { navLink: v })}
                />
                <ColorInput
                  label="Warna Background"
                  value={settings.tombol.navBg}
                  onChange={(v) => patchSection('tombol', { navBg: v })}
                />
                <ColorInput
                  label="Warna Teks"
                  value={settings.tombol.navText}
                  onChange={(v) => patchSection('tombol', { navText: v })}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600 uppercase">Tombol Utama Hero</p>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.tombol.ctaUtamaTampil}
                    onChange={(e) => patchSection('tombol', { ctaUtamaTampil: e.target.checked })}
                  />
                  Tampilkan
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Teks Tombol"
                  value={settings.tombol.ctaUtamaTeks}
                  onChange={(v) => patchSection('tombol', { ctaUtamaTeks: v })}
                />
                <TextInput
                  label="Link"
                  value={settings.tombol.ctaUtamaLink}
                  onChange={(v) => patchSection('tombol', { ctaUtamaLink: v })}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600 uppercase">Tombol Sekunder Hero</p>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.tombol.ctaSekunderTampil}
                    onChange={(e) => patchSection('tombol', { ctaSekunderTampil: e.target.checked })}
                  />
                  Tampilkan
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TextInput
                  label="Teks Tombol"
                  value={settings.tombol.ctaSekunderTeks}
                  onChange={(v) => patchSection('tombol', { ctaSekunderTeks: v })}
                />
                <TextInput
                  label="Link"
                  value={settings.tombol.ctaSekunderLink}
                  onChange={(v) => patchSection('tombol', { ctaSekunderLink: v })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ColorInput
                  label="Background"
                  value={settings.tombol.ctaSekunderBg}
                  onChange={(v) => patchSection('tombol', { ctaSekunderBg: v })}
                />
                <ColorInput
                  label="Teks"
                  value={settings.tombol.ctaSekunderText}
                  onChange={(v) => patchSection('tombol', { ctaSekunderText: v })}
                />
                <ColorInput
                  label="Garis Tepi"
                  value={settings.tombol.ctaSekunderBorder}
                  onChange={(v) => patchSection('tombol', { ctaSekunderBorder: v })}
                />
              </div>
            </div>
          </div>
        );

      case 'statistik':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Angka Statistik / Pencapaian
              </p>
              <button
                type="button"
                onClick={() =>
                  patchSection('statistik', {
                    items: [...(settings.statistik.items || []), { angka: '10+', label: 'Label Baru' }],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Angka
              </button>
            </div>
            {(settings.statistik.items || []).map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <input
                  type="text"
                  value={item.angka}
                  onChange={(e) => {
                    const next = [...settings.statistik.items];
                    next[idx] = { ...next[idx], angka: e.target.value };
                    patchSection('statistik', { items: next });
                  }}
                  placeholder="45+"
                  className="w-24 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm font-bold"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...settings.statistik.items];
                    next[idx] = { ...next[idx], label: e.target.value };
                    patchSection('statistik', { items: next });
                  }}
                  placeholder="Cabang Aktif"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    patchSection('statistik', {
                      items: settings.statistik.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        );

      case 'logo_klien':
        return (
          <div className="space-y-4">
            <GroupPanel title="Judul Section">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Teks Awal Judul"
                  value={settings.logo_klien.judulPrefix}
                  onChange={(v) => patchSection('logo_klien', { judulPrefix: v })}
                />
                <TextInput
                  label="Teks Highlight Judul"
                  value={settings.logo_klien.judulHighlight}
                  onChange={(v) => patchSection('logo_klien', { judulHighlight: v })}
                />
                <TextInput
                  label="Teks Akhir Judul"
                  value={settings.logo_klien.judulSuffix}
                  onChange={(v) => patchSection('logo_klien', { judulSuffix: v })}
                />
                <TextInput
                  label="Catatan Kecil"
                  value={settings.logo_klien.catatan}
                  onChange={(v) => patchSection('logo_klien', { catatan: v })}
                />
              </div>
            </GroupPanel>

            <ObjectListEditor
              label="Daftar Logo / Brand"
              items={settings.logo_klien.items || []}
              onChange={(next) => patchSection('logo_klien', { items: next })}
              createItem={() => ({
                nama: 'Brand Baru',
                huruf: 'B',
                warna: '#142d88',
                hoverColor: '#142d88',
                logoUrl: '',
              })}
              addLabel="Tambah Logo"
              summaryLabel={(item) => item.nama || 'Tanpa nama'}
              renderItem={(item, update) => (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label="Nama Brand"
                      value={item.nama}
                      onChange={(v) => update({ nama: v })}
                    />
                    <TextInput
                      label="Huruf Inisial"
                      value={item.huruf}
                      onChange={(v) => update({ huruf: v })}
                    />
                    <ColorInput
                      label="Warna Dasar"
                      value={item.warna}
                      onChange={(v) => update({ warna: v })}
                    />
                    <ColorInput
                      label="Warna Hover"
                      value={item.hoverColor}
                      onChange={(v) => update({ hoverColor: v })}
                    />
                  </div>
                  <ImageUploadField
                    label="Logo Gambar (Opsional)"
                    value={item.logoUrl || ''}
                    onChange={(url) => update({ logoUrl: url })}
                    helper="Jika kosong, tampil sebagai badge huruf inisial berwarna."
                  />
                </>
              )}
            />
          </div>
        );

      case 'program':
        return (
          <div className="space-y-4">
            <GroupPanel title="Judul & Tombol Konsultasi Program">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Program"
                  value={settings.program.judul}
                  onChange={(v) => patchSection('program', { judul: v })}
                />
                <TextInput
                  label="Judul Aksen"
                  value={settings.program.judulAksen}
                  onChange={(v) => patchSection('program', { judulAksen: v })}
                />
                <TextInput
                  label="Teks Tombol Konsultasi"
                  value={settings.program.konsultasiTeks}
                  onChange={(v) => patchSection('program', { konsultasiTeks: v })}
                />
              </div>
              <TextArea
                label="Pesan WhatsApp Konsultasi"
                value={settings.program.konsultasiWaMessage}
                onChange={(v) => patchSection('program', { konsultasiWaMessage: v })}
                rows={2}
              />
            </GroupPanel>

            <ObjectListEditor
              label="Tab Program"
              items={settings.program.items || []}
              onChange={(next) => patchSection('program', { items: next })}
              createItem={() => ({
                id: `program-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                label: 'Program Baru',
                gambarUrl: '',
                gambarAlt: '',
                levelNote: '',
                tags: [],
                ctaLabel: 'Daftar Program',
                waMessage: '',
                cards: [
                  {
                    badge: 'Program',
                    judul: 'Kartu Baru',
                    deskripsi: '',
                    footerIcon: 'sparkles',
                    footerTeks: '',
                  },
                ],
              })}
              addLabel="Tambah Tab Program"
              summaryLabel={(item) => `${item.label || 'Tanpa label'} (${(item.cards || []).length} kartu)`}
              renderItem={(tab, update) => (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label="Label Tab"
                      value={tab.label}
                      onChange={(v) => update({ label: v })}
                    />
                    <TextInput
                      label="Keterangan Jenjang"
                      value={tab.levelNote}
                      onChange={(v) => update({ levelNote: v })}
                    />
                    <TextInput
                      label="Teks Tombol Daftar"
                      value={tab.ctaLabel}
                      onChange={(v) => update({ ctaLabel: v })}
                    />
                    <TextInput
                      label="Alt Text Gambar"
                      value={tab.gambarAlt}
                      onChange={(v) => update({ gambarAlt: v })}
                    />
                  </div>
                  <ImageUploadField
                    label="Gambar Program"
                    value={tab.gambarUrl}
                    onChange={(url) => update({ gambarUrl: url })}
                  />
                  <TextArea
                    label="Pesan WhatsApp Pendaftaran"
                    value={tab.waMessage}
                    onChange={(v) => update({ waMessage: v })}
                    rows={2}
                  />
                  <ListEditor
                    label="Tag / Mata Pelajaran"
                    items={tab.tags || []}
                    onChange={(next) => update({ tags: next })}
                    addLabel="Tambah Tag"
                  />
                  <ObjectListEditor
                    label="Kartu Program"
                    items={tab.cards || []}
                    onChange={(next) => update({ cards: next })}
                    createItem={() => ({
                      badge: 'Program',
                      judul: 'Kartu Baru',
                      deskripsi: '',
                      footerIcon: 'sparkles',
                      footerTeks: '',
                    })}
                    addLabel="Tambah Kartu"
                    summaryLabel={(item) => item.judul || 'Tanpa judul'}
                    renderItem={(card, updateCard) => (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <TextInput
                            label="Badge"
                            value={card.badge}
                            onChange={(v) => updateCard({ badge: v })}
                          />
                          <TextInput
                            label="Judul Kartu"
                            value={card.judul}
                            onChange={(v) => updateCard({ judul: v })}
                          />
                        </div>
                        <TextArea
                          label="Deskripsi"
                          value={card.deskripsi}
                          onChange={(v) => updateCard({ deskripsi: v })}
                          rows={2}
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <ColorSelectIcon
                            label="Ikon Footer"
                            value={card.footerIcon}
                            onChange={(v) => updateCard({ footerIcon: v })}
                            options={EUDA_ICON_NAMES}
                          />
                          <TextInput
                            label="Teks Footer"
                            value={card.footerTeks}
                            onChange={(v) => updateCard({ footerTeks: v })}
                          />
                        </div>
                      </>
                    )}
                  />
                </>
              )}
            />
          </div>
        );

      case 'keunggulan':
        return (
          <div className="space-y-5">
            <GroupPanel title="Judul Section Keunggulan">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul"
                  value={settings.keunggulan.judul}
                  onChange={(v) => patchSection('keunggulan', { judul: v })}
                />
                <TextInput
                  label="Judul Aksen"
                  value={settings.keunggulan.judulAksen}
                  onChange={(v) => patchSection('keunggulan', { judulAksen: v })}
                />
              </div>
              <TextArea
                label="Deskripsi Section"
                value={settings.keunggulan.deskripsi}
                onChange={(v) => patchSection('keunggulan', { deskripsi: v })}
                rows={2}
              />
            </GroupPanel>

            {settings.keunggulan.bentoGrid && (() => {
              const bg = settings.keunggulan.bentoGrid;
              const updateBg = (patch: Partial<typeof bg>) =>
                patchSection('keunggulan', { bentoGrid: { ...bg, ...patch } });
              return (
                <>
                  <GroupPanel title="Kartu Bento 1 — Radar & Avatar Orbit">
                    <TextInput
                      label="Judul Kartu 1"
                      value={bg.card1Judul}
                      onChange={(v) => updateBg({ card1Judul: v })}
                    />
                    <TextArea
                      label="Deskripsi Kartu 1"
                      value={bg.card1Deskripsi}
                      onChange={(v) => updateBg({ card1Deskripsi: v })}
                      rows={2}
                    />
                    <ObjectListEditor
                      label="Avatar Orbit (Maks 6 Foto)"
                      items={bg.card1Avatars || []}
                      onChange={(next) => updateBg({ card1Avatars: next })}
                      createItem={() => ({ src: '', online: true })}
                      addLabel="Tambah Avatar"
                      summaryLabel={(item, idx) => `Avatar ${idx + 1} · ${item.online ? 'Online' : 'Offline'}`}
                      renderItem={(item, update) => (
                        <>
                          <ImageUploadField
                            label="Foto Avatar"
                            value={item.src}
                            onChange={(url) => update({ src: url })}
                          />
                          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.online}
                              onChange={(e) => update({ online: e.target.checked })}
                            />
                            Tampilkan indikator hijau (online)
                          </label>
                        </>
                      )}
                    />
                  </GroupPanel>

                  <GroupPanel title="Kartu Bento 2 — Pratinjau Portal Ponsel">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Judul Kartu 2"
                        value={bg.card2Judul}
                        onChange={(v) => updateBg({ card2Judul: v })}
                      />
                      <TextInput
                        label="Judul Aplikasi di Ponsel"
                        value={bg.card2AppTitle}
                        onChange={(v) => updateBg({ card2AppTitle: v })}
                      />
                      <TextInput
                        label="Placeholder Pencarian"
                        value={bg.card2SearchPlaceholder}
                        onChange={(v) => updateBg({ card2SearchPlaceholder: v })}
                      />
                      <TextInput
                        label="Judul Aktivitas"
                        value={bg.card2ActivityTitle}
                        onChange={(v) => updateBg({ card2ActivityTitle: v })}
                      />
                      <TextInput
                        label="Label Urutan"
                        value={bg.card2SortLabel}
                        onChange={(v) => updateBg({ card2SortLabel: v })}
                      />
                    </div>
                    <TextArea
                      label="Deskripsi Kartu 2"
                      value={bg.card2Deskripsi}
                      onChange={(v) => updateBg({ card2Deskripsi: v })}
                      rows={2}
                    />
                    <ObjectListEditor
                      label="Daftar Kelas di Ponsel"
                      items={bg.card2Classes || []}
                      onChange={(next) => updateBg({ card2Classes: next })}
                      createItem={() => ({
                        name: 'Kelas Baru',
                        repo: '· Privat',
                        status: 'Jadwal tersedia',
                        active: false,
                      })}
                      addLabel="Tambah Kelas"
                      summaryLabel={(item) => item.name || 'Kelas'}
                      renderItem={(item, update) => (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <TextInput
                              label="Nama Kelas"
                              value={item.name}
                              onChange={(v) => update({ name: v })}
                            />
                            <TextInput
                              label="Sub-label (Format)"
                              value={item.repo}
                              onChange={(v) => update({ repo: v })}
                            />
                          </div>
                          <TextInput
                            label="Status"
                            value={item.status}
                            onChange={(v) => update({ status: v })}
                          />
                          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.active}
                              onChange={(e) => update({ active: e.target.checked })}
                            />
                            Status sedang berlangsung (titik hijau berkedip)
                          </label>
                        </>
                      )}
                    />
                  </GroupPanel>

                  <GroupPanel title="Kartu Bento 3 — Tanya Jawab Interaktif">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Judul Kartu 3"
                        value={bg.card3Judul}
                        onChange={(v) => updateBg({ card3Judul: v })}
                      />
                      <TextInput
                        label="Badge Penanya"
                        value={bg.card3StudentBadge}
                        onChange={(v) => updateBg({ card3StudentBadge: v })}
                      />
                    </div>
                    <TextArea
                      label="Deskripsi Kartu 3"
                      value={bg.card3Deskripsi}
                      onChange={(v) => updateBg({ card3Deskripsi: v })}
                      rows={2}
                    />
                    <TextArea
                      label="Pertanyaan Siswa"
                      value={bg.card3StudentPrompt}
                      onChange={(v) => updateBg({ card3StudentPrompt: v })}
                      rows={2}
                    />
                    <TextArea
                      label="Balasan Tutor"
                      value={bg.card3TutorReply}
                      onChange={(v) => updateBg({ card3TutorReply: v })}
                      rows={2}
                    />
                  </GroupPanel>

                  <GroupPanel title="Kartu Bento 4 — Kalender Jadwal">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Judul Kartu 4"
                        value={bg.card4Judul}
                        onChange={(v) => updateBg({ card4Judul: v })}
                      />
                      <TextInput
                        label="Label Bulan"
                        value={bg.card4MonthLabel}
                        onChange={(v) => updateBg({ card4MonthLabel: v })}
                      />
                      <TextInput
                        label="Badge Minggu"
                        value={bg.card4WeekBadge}
                        onChange={(v) => updateBg({ card4WeekBadge: v })}
                      />
                    </div>
                    <TextArea
                      label="Deskripsi Kartu 4"
                      value={bg.card4Deskripsi}
                      onChange={(v) => updateBg({ card4Deskripsi: v })}
                      rows={2}
                    />
                    <ListEditor
                      label="Jam Baris Kalender (4 Jam)"
                      items={bg.card4Hours || []}
                      onChange={(next) => updateBg({ card4Hours: next })}
                      addLabel="Tambah Jam"
                    />
                    <ObjectListEditor
                      label="Hari Kalender (5 Hari)"
                      items={bg.card4Days || []}
                      onChange={(next) => updateBg({ card4Days: next })}
                      createItem={() => ({ label: 'Sab', num: '7', active: false })}
                      addLabel="Tambah Hari"
                      summaryLabel={(d) => `${d.label} ${d.num}`}
                      renderItem={(d, update) => (
                        <div className="grid grid-cols-3 gap-3 items-end">
                          <TextInput label="Hari" value={d.label} onChange={(v) => update({ label: v })} />
                          <TextInput label="Tanggal" value={d.num} onChange={(v) => update({ num: v })} />
                          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pb-2">
                            <input
                              type="checkbox"
                              checked={d.active}
                              onChange={(e) => update({ active: e.target.checked })}
                            />
                            Hari Aktif
                          </label>
                        </div>
                      )}
                    />
                    <ObjectListEditor
                      label="Blok Jadwal di Kalender"
                      items={bg.card4Events || []}
                      onChange={(next) => updateBg({ card4Events: next })}
                      createItem={() => ({
                        title: 'Kelas Baru',
                        col: 2,
                        row: 1,
                        rowSpan: 1,
                        variant: 'primary' as const,
                        avatars: [],
                      })}
                      addLabel="Tambah Jadwal"
                      summaryLabel={(ev) => `${ev.title} (Kolom ${ev.col}, Baris ${ev.row})`}
                      renderItem={(ev, update) => (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <TextInput label="Judul Jadwal" value={ev.title} onChange={(v) => update({ title: v })} />
                            <label className="block space-y-1.5">
                              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Gaya Kartu</span>
                              <select
                                value={ev.variant}
                                onChange={(e) => update({ variant: e.target.value as any })}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800"
                              >
                                <option value="primary">Putih Border Biru</option>
                                <option value="light">Putih Netral</option>
                                <option value="dark">Biru Gelap</option>
                                <option value="soft">Biru Muda</option>
                                <option value="faded">Transparan / Redup</option>
                              </select>
                            </label>
                            <TextInput
                              label="Kolom Hari (2–6)"
                              type="number"
                              value={String(ev.col)}
                              onChange={(v) => update({ col: Math.min(6, Math.max(2, Number(v) || 2)) })}
                            />
                            <TextInput
                              label="Baris Jam (1–4)"
                              type="number"
                              value={String(ev.row)}
                              onChange={(v) => update({ row: Math.min(4, Math.max(1, Number(v) || 1)) })}
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Avatar Peserta</span>
                              <button
                                type="button"
                                onClick={() => update({ avatars: [...(ev.avatars || []), ''] })}
                                className="text-xs font-bold text-blue-600 hover:text-blue-800"
                              >
                                + Tambah Foto
                              </button>
                            </div>
                            {(ev.avatars || []).map((av, aIdx) => (
                              <div key={aIdx} className="space-y-2 rounded-xl border border-slate-200 bg-white p-2.5">
                                <ImageUploadField
                                  label={`Avatar ${aIdx + 1}`}
                                  value={av}
                                  onChange={(url) => {
                                    const next = [...(ev.avatars || [])];
                                    next[aIdx] = url;
                                    update({ avatars: next });
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => update({ avatars: (ev.avatars || []).filter((_, i) => i !== aIdx) })}
                                  className="text-xs font-semibold text-red-600 hover:text-red-700"
                                >
                                  Hapus Foto
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    />
                  </GroupPanel>
                </>
              );
            })()}

            <GroupPanel title="Bento 1 — Peta Kurikulum">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Badge"
                  value={settings.keunggulan.bento1.badge}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, badge: v },
                    })
                  }
                />
                <TextInput
                  label="Judul"
                  value={settings.keunggulan.bento1.judul}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, judul: v },
                    })
                  }
                />
              </div>
              <TextArea
                label="Deskripsi"
                value={settings.keunggulan.bento1.deskripsi}
                onChange={(v) =>
                  patchSection('keunggulan', {
                    bento1: { ...settings.keunggulan.bento1, deskripsi: v },
                  })
                }
                rows={2}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ListEditor
                  label="Label Kiri"
                  items={settings.keunggulan.bento1.labelKiri || []}
                  onChange={(next) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, labelKiri: next },
                    })
                  }
                  addLabel="Tambah Label"
                />
                <ListEditor
                  label="Label Kanan"
                  items={settings.keunggulan.bento1.labelKanan || []}
                  onChange={(next) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, labelKanan: next },
                    })
                  }
                  addLabel="Tambah Label"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Label Tengah"
                  value={settings.keunggulan.bento1.labelTengah}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, labelTengah: v },
                    })
                  }
                />
                <TextInput
                  label="Sub Label Tengah"
                  value={settings.keunggulan.bento1.labelTengahSub}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento1: { ...settings.keunggulan.bento1, labelTengahSub: v },
                    })
                  }
                />
              </div>
            </GroupPanel>

            <GroupPanel title="Bento 2 — Jadwal Mingguan">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TextInput
                  label="Badge"
                  value={settings.keunggulan.bento2.badge}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, badge: v },
                    })
                  }
                />
                <TextInput
                  label="Judul"
                  value={settings.keunggulan.bento2.judul}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, judul: v },
                    })
                  }
                />
                <TextInput
                  label="Status"
                  value={settings.keunggulan.bento2.status}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, status: v },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <ListEditor
                  label="Hari"
                  items={settings.keunggulan.bento2.hari || []}
                  onChange={(next) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, hari: next },
                    })
                  }
                  addLabel="Tambah"
                />
                <ListEditor
                  label="Jam"
                  items={settings.keunggulan.bento2.jam || []}
                  onChange={(next) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, jam: next },
                    })
                  }
                  addLabel="Tambah"
                />
                <ListEditor
                  label="Chip Kelas"
                  items={settings.keunggulan.bento2.chipLabels || []}
                  onChange={(next) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, chipLabels: next },
                    })
                  }
                  addLabel="Tambah"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Footer Kiri"
                  value={settings.keunggulan.bento2.footerKiri}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, footerKiri: v },
                    })
                  }
                />
                <TextInput
                  label="Footer Kanan"
                  value={settings.keunggulan.bento2.footerKanan}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento2: { ...settings.keunggulan.bento2, footerKanan: v },
                    })
                  }
                />
              </div>
            </GroupPanel>

            <GroupPanel title="Bento 3 — Katalog Program">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Badge"
                  value={settings.keunggulan.bento3.badge}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, badge: v },
                    })
                  }
                />
                <TextInput
                  label="Judul"
                  value={settings.keunggulan.bento3.judul}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, judul: v },
                    })
                  }
                />
                <TextInput
                  label="Label Sort"
                  value={settings.keunggulan.bento3.sortLabel}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, sortLabel: v },
                    })
                  }
                />
                <TextInput
                  label="Label Jumlah"
                  value={settings.keunggulan.bento3.countLabel}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, countLabel: v },
                    })
                  }
                />
              </div>
              <ListEditor
                label="Nama Kolom Tabel"
                items={settings.keunggulan.bento3.kolom || []}
                onChange={(next) =>
                  patchSection('keunggulan', {
                    bento3: { ...settings.keunggulan.bento3, kolom: next },
                  })
                }
                addLabel="Tambah Kolom"
              />
              <ObjectListEditor
                label="Filter Katalog"
                items={settings.keunggulan.bento3.filterItems || []}
                onChange={(next) =>
                  patchSection('keunggulan', {
                    bento3: { ...settings.keunggulan.bento3, filterItems: next },
                  })
                }
                createItem={() => ({ label: 'Filter Baru', value: 'baru' })}
                addLabel="Tambah Filter"
                summaryLabel={(item) => `${item.label} (${item.value})`}
                renderItem={(item, update) => (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label="Label Filter"
                      value={item.label}
                      onChange={(v) => update({ label: v })}
                    />
                    <TextInput
                      label="Nilai Filter"
                      value={item.value}
                      onChange={(v) => update({ value: v })}
                    />
                  </div>
                )}
              />
              <ObjectListEditor
                label="Baris Katalog Program"
                items={settings.keunggulan.bento3.rows || []}
                onChange={(next) =>
                  patchSection('keunggulan', {
                    bento3: { ...settings.keunggulan.bento3, rows: next },
                  })
                }
                createItem={() => ({
                  judul: 'Program Baru',
                  deskripsi: '',
                  ikon: 'bookOpen',
                  warna: '#142d88',
                  jenjang: 'Umum',
                  filter: settings.keunggulan.bento3.filterItems?.[0]?.value || 'semua',
                  format: 'Privat',
                })}
                addLabel="Tambah Baris"
                summaryLabel={(item) => item.judul || 'Tanpa judul'}
                renderItem={(row, update) => (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Judul"
                        value={row.judul}
                        onChange={(v) => update({ judul: v })}
                      />
                      <TextInput
                        label="Jenjang (Tampilan)"
                        value={row.jenjang}
                        onChange={(v) => update({ jenjang: v })}
                      />
                      <TextInput
                        label="Format"
                        value={row.format}
                        onChange={(v) => update({ format: v })}
                      />
                      <TextInput
                        label="Nilai Filter"
                        value={row.filter}
                        onChange={(v) => update({ filter: v })}
                        helper="Harus sama dengan salah satu Nilai Filter."
                      />
                      <ColorSelectIcon
                        label="Ikon"
                        value={row.ikon}
                        onChange={(v) => update({ ikon: v })}
                        options={EUDA_ICON_NAMES}
                      />
                      <ColorInput
                        label="Warna Ikon & Badge"
                        value={row.warna}
                        onChange={(v) => update({ warna: v })}
                      />
                    </div>
                    <TextArea
                      label="Deskripsi"
                      value={row.deskripsi}
                      onChange={(v) => update({ deskripsi: v })}
                      rows={2}
                    />
                  </>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Catatan Bawah"
                  value={settings.keunggulan.bento3.catatanJudul}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, catatanJudul: v },
                    })
                  }
                />
                <TextInput
                  label="Teks Tautan Tanya Jadwal"
                  value={settings.keunggulan.bento3.tanyaJadwalTeks}
                  onChange={(v) =>
                    patchSection('keunggulan', {
                      bento3: { ...settings.keunggulan.bento3, tanyaJadwalTeks: v },
                    })
                  }
                />
              </div>
              <TextArea
                label="Isi Catatan Bawah"
                value={settings.keunggulan.bento3.catatanIsi}
                onChange={(v) =>
                  patchSection('keunggulan', {
                    bento3: { ...settings.keunggulan.bento3, catatanIsi: v },
                  })
                }
                rows={2}
              />
              <TextArea
                label="Pesan WhatsApp Tanya Jadwal"
                value={settings.keunggulan.bento3.tanyaJadwalWaMessage}
                onChange={(v) =>
                  patchSection('keunggulan', {
                    bento3: { ...settings.keunggulan.bento3, tanyaJadwalWaMessage: v },
                  })
                }
                rows={2}
              />
            </GroupPanel>

            <GroupPanel title="Kartu Fitur / Program Tambahan (Database)">
              <p className="text-[11px] text-slate-500">
                Kartu ini tampil di bawah bento keunggulan. Klik kartu untuk mengedit.
              </p>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Kartu program & keunggulan yang tampil di landing page.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddFitur}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Tambah Program
                  </button>
                </div>
                {fitur.map((f, idx) => {
                  const open = expandedFitur === f.id;
                  return (
                    <div
                      key={f.id}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedFitur(open ? null : f.id)}
                        className="w-full flex items-center gap-3 px-3.5 py-3 text-left"
                      >
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{ backgroundColor: f.warna_badge || '#142d88' }}
                        >
                          {idx + 1}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-bold text-slate-800 truncate">
                            {f.judul || 'Tanpa judul'}
                          </span>
                          <span className="block text-[11px] text-slate-500 truncate">
                            {f.kategori || 'Program'} · {f.status_aktif ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </span>
                        {open ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      {open && (
                        <div className="p-3.5 pt-0 space-y-3">
                          <TextInput
                            label="Judul Program"
                            value={f.judul}
                            onChange={(v) => updateFitur(f.id, { judul: v })}
                          />
                          <TextArea
                            label="Deskripsi"
                            value={f.deskripsi}
                            onChange={(v) => updateFitur(f.id, { deskripsi: v })}
                            rows={2}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Field label="Ikon">
                              <select
                                value={f.ikon}
                                onChange={(e) => updateFitur(f.id, { ikon: e.target.value })}
                                className={inputCls}
                              >
                                {AVAILABLE_ICONS.map((name) => (
                                  <option key={name} value={name}>
                                    {name}
                                  </option>
                                ))}
                              </select>
                            </Field>
                            <TextInput
                              label="Kategori"
                              value={f.kategori}
                              onChange={(v) => updateFitur(f.id, { kategori: v })}
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                            <ColorInput
                              label="Warna Badge / Ikon"
                              value={f.warna_badge}
                              onChange={(v) => updateFitur(f.id, { warna_badge: v })}
                            />
                            <TextInput
                              label="Urutan"
                              type="number"
                              value={String(f.urutan ?? 0)}
                              onChange={(v) => updateFitur(f.id, { urutan: Number(v) || 0 })}
                            />
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(f.status_aktif)}
                                onChange={(e) =>
                                  updateFitur(f.id, { status_aktif: e.target.checked ? 1 : 0 })
                                }
                              />
                              Tampilkan di landing page
                            </label>
                            <button
                              type="button"
                              onClick={() => removeFitur(f.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </GroupPanel>
          </div>
        );

      case 'tentang':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label="Eyebrow"
                value={settings.tentang.eyebrow}
                onChange={(v) => patchSection('tentang', { eyebrow: v })}
              />
              <TextInput
                label="Judul Section"
                value={settings.tentang.judul}
                onChange={(v) => patchSection('tentang', { judul: v })}
              />
            </div>
            <ImageUploadField
              label="Foto Tentang Kami"
              value={settings.tentang.gambarUrl}
              onChange={(url) => patchSection('tentang', { gambarUrl: url })}
            />
            <TextArea
              label="Paragraf 1"
              value={settings.tentang.deskripsi}
              onChange={(v) => patchSection('tentang', { deskripsi: v })}
            />
            <TextArea
              label="Paragraf 2"
              value={settings.tentang.paragraf2}
              onChange={(v) => patchSection('tentang', { paragraf2: v })}
            />
            <GroupPanel title="Elemen Dekoratif Orbit">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Label Orbit"
                  value={settings.tentang.orbitLabel}
                  onChange={(v) => patchSection('tentang', { orbitLabel: v })}
                />
                <TextInput
                  label="Teks Rating"
                  value={settings.tentang.ratingTeks}
                  onChange={(v) => patchSection('tentang', { ratingTeks: v })}
                />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Avatar Melayang (Upload / URL)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      patchSection('tentang', {
                        avatarUrls: [...(settings.tentang.avatarUrls || []), ''],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Avatar
                  </button>
                </div>
                {(settings.tentang.avatarUrls || []).map((url, idx) => (
                  <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <ImageUploadField
                      label={`Avatar ${idx + 1}`}
                      value={url}
                      onChange={(nextUrl) => {
                        const copy = [...(settings.tentang.avatarUrls || [])];
                        copy[idx] = nextUrl;
                        patchSection('tentang', { avatarUrls: copy });
                      }}
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          patchSection('tentang', {
                            avatarUrls: (settings.tentang.avatarUrls || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus Avatar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GroupPanel>
            <ListEditor
              label="Poin Keunggulan"
              items={settings.tentang.poinKeunggulan}
              onChange={(next) => patchSection('tentang', { poinKeunggulan: next })}
              addLabel="Tambah Poin"
            />
          </div>
        );

      case 'visi_misi':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextInput
                label="Eyebrow"
                value={settings.visi_misi.eyebrow}
                onChange={(v) => patchSection('visi_misi', { eyebrow: v })}
              />
              <TextInput
                label="Judul Section"
                value={settings.visi_misi.judulSection}
                onChange={(v) => patchSection('visi_misi', { judulSection: v })}
              />
            </div>
            <GroupPanel title="Kartu Visi">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Badge Visi"
                  value={settings.visi_misi.visiBadge}
                  onChange={(v) => patchSection('visi_misi', { visiBadge: v })}
                />
                <TextInput
                  label="Judul Visi"
                  value={settings.visi_misi.visiJudul}
                  onChange={(v) => patchSection('visi_misi', { visiJudul: v })}
                />
              </div>
              <TextArea
                label="Isi Visi"
                value={settings.visi_misi.visiIsi}
                onChange={(v) => patchSection('visi_misi', { visiIsi: v })}
              />
              <TextInput
                label="Teks Penutup Visi"
                value={settings.visi_misi.visiPenutup}
                onChange={(v) => patchSection('visi_misi', { visiPenutup: v })}
              />
            </GroupPanel>
            <GroupPanel title="Kartu Misi">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Badge Misi"
                  value={settings.visi_misi.misiBadge}
                  onChange={(v) => patchSection('visi_misi', { misiBadge: v })}
                />
                <TextInput
                  label="Judul Misi"
                  value={settings.visi_misi.misiJudul}
                  onChange={(v) => patchSection('visi_misi', { misiJudul: v })}
                />
              </div>
              <ListEditor
                label="Poin-Poin Misi"
                items={settings.visi_misi.misiList}
                onChange={(next) => patchSection('visi_misi', { misiList: next })}
                addLabel="Tambah Misi"
                multiline
              />
            </GroupPanel>
          </div>
        );

      case 'tutor_ulasan':
        return (
          <div className="space-y-5">
            <GroupPanel title="Sumber Data Tutor & Ulasan">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Sumber Data Tutor
                  </span>
                  <select
                    value={settings.tutor_ulasan.sumberDataTutor || 'lokal'}
                    onChange={(e) =>
                      patchSection('tutor_ulasan', {
                        sumberDataTutor: e.target.value as 'lokal' | 'management',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800"
                  >
                    <option value="lokal">Database Lokal CMS (Bisa Diatur Bebas)</option>
                    <option value="management">Sinkron EduA Management</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Sumber Data Ulasan
                  </span>
                  <select
                    value={settings.tutor_ulasan.sumberDataUlasan || 'lokal'}
                    onChange={(e) =>
                      patchSection('tutor_ulasan', {
                        sumberDataUlasan: e.target.value as 'lokal' | 'management',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800"
                  >
                    <option value="lokal">Database Lokal CMS (Bisa Diatur Bebas)</option>
                    <option value="management">Sinkron EduA Management</option>
                  </select>
                </label>
              </div>
              <p className="text-[11px] text-slate-500">
                Pilih <strong>Database Lokal CMS</strong> agar data tutor, foto tutor, dan ulasan yang Anda edit di bawah langsung tampil di landing page.
              </p>
            </GroupPanel>

            <GroupPanel title="Daftar Tutor (Database)">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Tambah, edit, upload foto, atau hapus tutor yang tampil di landing page.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddTutor}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Tambah Tutor
                  </button>
                </div>
                {tutors.map((t, idx) => {
                  const open = expandedTutor === t.id;
                  return (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedTutor(open ? null : t.id)}
                        className="w-full flex items-center gap-3 px-3.5 py-3 text-left"
                      >
                        <span className="w-10 h-10 rounded-xl bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                          {t.foto_url ? (
                            <img
                              src={t.foto_url}
                              alt={t.nama_lengkap}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-slate-400" />
                          )}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-bold text-slate-800 truncate">
                            {t.nama_lengkap || `Tutor ${idx + 1}`}
                          </span>
                          <span className="block text-[11px] text-slate-500 truncate">
                            {t.nip} · {t.cabang_nama || 'EduA'} · {t.status_aktif ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </span>
                        {open ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      {open && (
                        <div className="p-3.5 pt-0 space-y-3">
                          <ImageUploadField
                            label="Foto Tutor"
                            value={t.foto_url || ''}
                            onChange={(url) => updateTutor(t.id, { foto_url: url })}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <TextInput
                              label="Nama Lengkap"
                              value={t.nama_lengkap}
                              onChange={(v) => updateTutor(t.id, { nama_lengkap: v })}
                            />
                            <TextInput
                              label="NIP / Kode Tutor"
                              value={t.nip}
                              onChange={(v) => updateTutor(t.id, { nip: v })}
                            />
                            <label className="block space-y-1.5">
                              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                                Status Kepegawaian
                              </span>
                              <select
                                value={t.status_kepegawaian}
                                onChange={(e) =>
                                  updateTutor(t.id, {
                                    status_kepegawaian: e.target.value as 'tetap' | 'kontrak' | 'tidak_tetap',
                                  })
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800"
                              >
                                <option value="tetap">Tetap</option>
                                <option value="kontrak">Kontrak</option>
                                <option value="tidak_tetap">Tidak Tetap</option>
                              </select>
                            </label>
                            <TextInput
                              label="Cabang"
                              value={t.cabang_nama || ''}
                              onChange={(v) => updateTutor(t.id, { cabang_nama: v })}
                            />
                            <TextInput
                              label="Total Mengajar (Sesi)"
                              type="number"
                              value={String(t.total_mengajar ?? 0)}
                              onChange={(v) => updateTutor(t.id, { total_mengajar: Math.max(0, Number(v) || 0) })}
                            />
                            <TextInput
                              label="Urutan"
                              type="number"
                              value={String(t.urutan ?? 0)}
                              onChange={(v) => updateTutor(t.id, { urutan: Number(v) || 0 })}
                            />
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(t.status_aktif)}
                                onChange={(e) =>
                                  updateTutor(t.id, { status_aktif: e.target.checked ? 1 : 0 })
                                }
                              />
                              Tampilkan di landing page
                            </label>
                            <button
                              type="button"
                              onClick={() => removeTutor(t.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus Tutor
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {tutors.length === 0 && (
                  <p className="text-xs text-slate-400 italic">Belum ada data tutor.</p>
                )}
              </div>
            </GroupPanel>

            <GroupPanel title="Daftar Ulasan / Testimoni (Database)">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Kelola testimoni dan rating siswa yang tampil di landing page.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddReview}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Tambah Ulasan
                  </button>
                </div>
                {reviews.map((r, idx) => {
                  const open = expandedReview === r.id;
                  return (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedReview(open ? null : r.id)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-slate-800 truncate">
                            {r.nama_siswa || `Siswa ${idx + 1}`} · ★ {r.rating}
                          </span>
                          <span className="block text-[11px] text-slate-500 truncate">
                            {r.jenjang_siswa || 'Umum'} · {r.status_tampil ? 'Ditampilkan' : 'Disembunyikan'}
                          </span>
                        </span>
                        {open ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <div className="p-3.5 pt-0 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <TextInput
                              label="Nama Siswa"
                              value={r.nama_siswa}
                              onChange={(v) => updateReview(r.id, { nama_siswa: v })}
                            />
                            <TextInput
                              label="Jenjang"
                              value={r.jenjang_siswa}
                              onChange={(v) => updateReview(r.id, { jenjang_siswa: v })}
                            />
                            <TextInput
                              label="Nama Tutor"
                              value={r.nama_tutor}
                              onChange={(v) => updateReview(r.id, { nama_tutor: v })}
                            />
                            <label className="block space-y-1.5">
                              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                                Rating (1–5)
                              </span>
                              <select
                                value={String(r.rating)}
                                onChange={(e) => updateReview(r.id, { rating: Number(e.target.value) || 5 })}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800"
                              >
                                {[5, 4, 3, 2, 1].map((n) => (
                                  <option key={n} value={n}>
                                    {n} Bintang
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                          <TextArea
                            label="Komentar / Testimoni"
                            value={r.komentar}
                            onChange={(v) => updateReview(r.id, { komentar: v })}
                            rows={3}
                          />
                          <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(r.status_tampil)}
                                onChange={(e) =>
                                  updateReview(r.id, { status_tampil: e.target.checked ? 1 : 0 })
                                }
                              />
                              Tampilkan di landing page
                            </label>
                            <button
                              type="button"
                              onClick={() => removeReview(r.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus Ulasan
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {reviews.length === 0 && (
                  <p className="text-xs text-slate-400 italic">Belum ada ulasan siswa.</p>
                )}
              </div>
            </GroupPanel>

            <GroupPanel title="Teks Section Tutor">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow Tutor"
                  value={settings.tutor_ulasan.tutorEyebrow}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorEyebrow: v })}
                />
                <TextInput
                  label="Judul Tutor"
                  value={settings.tutor_ulasan.tutorJudul}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorJudul: v })}
                />
                <TextInput
                  label="Judul Aksen Tutor"
                  value={settings.tutor_ulasan.tutorJudulAksen}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorJudulAksen: v })}
                />
                <TextInput
                  label="Label Sesi Mengajar"
                  value={settings.tutor_ulasan.sesiLabel}
                  onChange={(v) => patchSection('tutor_ulasan', { sesiLabel: v })}
                />
                <TextInput
                  label="Teks Tombol Portal Tutor"
                  value={settings.tutor_ulasan.tutorTombolTeks}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorTombolTeks: v })}
                />
                <TextInput
                  label="Link Tombol Portal Tutor"
                  value={settings.tutor_ulasan.tutorTombolLink}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorTombolLink: v })}
                />
              </div>
              <TextArea
                label="Deskripsi Tutor"
                value={settings.tutor_ulasan.tutorDeskripsi}
                onChange={(v) => patchSection('tutor_ulasan', { tutorDeskripsi: v })}
                rows={2}
              />
              <TextArea
                label="Teks Saat Daftar Tutor Kosong"
                value={settings.tutor_ulasan.tutorKosongTeks}
                onChange={(v) => patchSection('tutor_ulasan', { tutorKosongTeks: v })}
                rows={2}
              />
            </GroupPanel>

            <GroupPanel title="Section Ulasan Siswa">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow Ulasan"
                  value={settings.tutor_ulasan.ulasanEyebrow}
                  onChange={(v) => patchSection('tutor_ulasan', { ulasanEyebrow: v })}
                />
                <TextInput
                  label="Judul Ulasan"
                  value={settings.tutor_ulasan.ulasanJudul}
                  onChange={(v) => patchSection('tutor_ulasan', { ulasanJudul: v })}
                />
                <TextInput
                  label="Judul Aksen Ulasan"
                  value={settings.tutor_ulasan.ulasanJudulAksen}
                  onChange={(v) => patchSection('tutor_ulasan', { ulasanJudulAksen: v })}
                />
                <TextInput
                  label="Akhiran Rating"
                  value={settings.tutor_ulasan.ratingSuffix}
                  onChange={(v) => patchSection('tutor_ulasan', { ratingSuffix: v })}
                  helper="Gunakan {total} untuk jumlah ulasan."
                />
                <TextInput
                  label="Prefix Nama Tutor di Ulasan"
                  value={settings.tutor_ulasan.tutorLabelPrefix}
                  onChange={(v) => patchSection('tutor_ulasan', { tutorLabelPrefix: v })}
                />
              </div>
              <TextArea
                label="Deskripsi Ulasan"
                value={settings.tutor_ulasan.ulasanDeskripsi}
                onChange={(v) => patchSection('tutor_ulasan', { ulasanDeskripsi: v })}
                rows={2}
              />
              <TextArea
                label="Teks Saat Belum Ada Ulasan"
                value={settings.tutor_ulasan.ulasanKosongTeks}
                onChange={(v) => patchSection('tutor_ulasan', { ulasanKosongTeks: v })}
                rows={2}
              />
            </GroupPanel>
          </div>
        );

      case 'galeri':
        return (
          <div className="space-y-5">
            <GroupPanel title="Teks Section Galeri">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow"
                  value={settings.galeri.eyebrow}
                  onChange={(v) => patchSection('galeri', { eyebrow: v })}
                />
                <TextInput
                  label="Label Filter Semua"
                  value={settings.galeri.semuaLabel}
                  onChange={(v) => patchSection('galeri', { semuaLabel: v })}
                />
                <TextInput
                  label="Judul Baris 1"
                  value={settings.galeri.judulBaris1}
                  onChange={(v) => patchSection('galeri', { judulBaris1: v })}
                />
                <TextInput
                  label="Judul Baris 2"
                  value={settings.galeri.judulBaris2}
                  onChange={(v) => patchSection('galeri', { judulBaris2: v })}
                />
                <TextInput
                  label="Label Info Jumlah Foto"
                  value={settings.galeri.infoLabel}
                  onChange={(v) => patchSection('galeri', { infoLabel: v })}
                  helper="Gunakan {count} untuk jumlah foto tampil."
                />
                <TextInput
                  label="Teks Footer Kiri"
                  value={settings.galeri.footerKiri}
                  onChange={(v) => patchSection('galeri', { footerKiri: v })}
                />
                <TextInput
                  label="Teks Footer Kanan"
                  value={settings.galeri.footerKanan}
                  onChange={(v) => patchSection('galeri', { footerKanan: v })}
                />
                <TextInput
                  label="Teks Saat Galeri Kosong"
                  value={settings.galeri.kosongTeks}
                  onChange={(v) => patchSection('galeri', { kosongTeks: v })}
                />
              </div>
              <TextArea
                label="Deskripsi Section"
                value={settings.galeri.deskripsi}
                onChange={(v) => patchSection('galeri', { deskripsi: v })}
                rows={2}
              />
            </GroupPanel>

            <GroupPanel title="Foto Galeri (Database)">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-slate-500">
                              Upload / ganti foto, atur judul, kategori, caption, dan urutan.
                            </p>
                            <button
                              type="button"
                              onClick={handleAddGaleri}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 shrink-0"
                            >
                              <Plus className="w-4 h-4" /> Tambah Foto
                            </button>
                          </div>
                          {galeri.map((g, idx) => {
                            const open = expandedGaleri === g.id;
                            return (
                              <div
                                key={g.id}
                                className="rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden"
                              >
                                <button
                                  type="button"
                                  onClick={() => setExpandedGaleri(open ? null : g.id)}
                                  className="w-full flex items-center gap-3 px-3.5 py-3 text-left"
                                >
                                  <span className="w-12 h-10 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                    {g.url_gambar ? (
                                      <img
                                        src={g.url_gambar}
                                        alt={g.judul}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <ImageIcon className="w-4 h-4 text-slate-400" />
                                    )}
                                  </span>
                                  <span className="flex-1 min-w-0">
                                    <span className="block text-sm font-bold text-slate-800 truncate">
                                      {g.judul || `Foto ${idx + 1}`}
                                    </span>
                                    <span className="block text-[11px] text-slate-500 truncate">
                                      {g.kategori || 'Kegiatan'} · {g.status_aktif ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                  </span>
                                  {open ? (
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400" />
                                  )}
                                </button>
                                {open && (
                                  <div className="p-3.5 pt-0 space-y-3">
                                    <ImageUploadField
                                      label="Foto Galeri"
                                      value={g.url_gambar || ''}
                                      onChange={(url) => updateGaleri(g.id, { url_gambar: url })}
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <TextInput
                                        label="Judul Foto"
                                        value={g.judul}
                                        onChange={(v) => updateGaleri(g.id, { judul: v })}
                                      />
                                      <TextInput
                                        label="Kategori"
                                        value={g.kategori || ''}
                                        onChange={(v) => updateGaleri(g.id, { kategori: v })}
                                      />
                                    </div>
                                    <TextArea
                                      label="Caption / Deskripsi"
                                      value={g.deskripsi || ''}
                                      onChange={(v) => updateGaleri(g.id, { deskripsi: v })}
                                      rows={2}
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <TextInput
                                        label="Urutan"
                                        type="number"
                                        value={String(g.urutan ?? 0)}
                                        onChange={(v) => updateGaleri(g.id, { urutan: Number(v) || 0 })}
                                      />
                                      <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-6">
                                        <input
                                          type="checkbox"
                                          checked={Boolean(g.status_aktif)}
                                          onChange={(e) =>
                                            updateGaleri(g.id, { status_aktif: e.target.checked ? 1 : 0 })
                                          }
                                        />
                                        Tampilkan di landing page
                                      </label>
                                    </div>
                                    <div className="flex justify-end">
                                      <button
                                        type="button"
                                        onClick={() => removeGaleri(g.id)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" /> Hapus Foto
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          {galeri.length === 0 && (
                            <p className="text-xs text-slate-400 italic">Belum ada foto galeri.</p>
                          )}
                        </div>
            </GroupPanel>
          </div>
        );

      case 'cta':
        return (
          <div className="space-y-4">
            <TextInput
              label="Judul Banner CTA"
              value={settings.cta.judul}
              onChange={(v) => patchSection('cta', { judul: v })}
            />
            <TextArea
              label="Subjudul Banner CTA"
              value={settings.cta.subjudul}
              onChange={(v) => patchSection('cta', { subjudul: v })}
              rows={2}
            />
            <GroupPanel title="Tombol Utama">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Teks Tombol"
                  value={settings.cta.tombolTeks}
                  onChange={(v) => patchSection('cta', { tombolTeks: v })}
                />
                <TextInput
                  label="Link Tombol"
                  value={settings.cta.tombolLink}
                  onChange={(v) => patchSection('cta', { tombolLink: v })}
                />
                <ColorInput
                  label="Warna Background Tombol"
                  value={settings.cta.tombolBg}
                  onChange={(v) => patchSection('cta', { tombolBg: v })}
                />
                <ColorInput
                  label="Warna Teks Tombol"
                  value={settings.cta.tombolText}
                  onChange={(v) => patchSection('cta', { tombolText: v })}
                />
              </div>
            </GroupPanel>
            <GroupPanel title="Tautan WhatsApp">
              <TextInput
                label="Teks Tautan WhatsApp"
                value={settings.cta.waTeks}
                onChange={(v) => patchSection('cta', { waTeks: v })}
              />
              <TextArea
                label="Pesan WhatsApp"
                value={settings.cta.waPesan}
                onChange={(v) => patchSection('cta', { waPesan: v })}
                rows={2}
              />
            </GroupPanel>
          </div>
        );

      case 'kontak':
        return (
          <div className="space-y-4">
            <GroupPanel title="Judul Section">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Eyebrow"
                  value={settings.kontak.eyebrow}
                  onChange={(v) => patchSection('kontak', { eyebrow: v })}
                />
                <TextInput
                  label="Judul Section Kontak"
                  value={settings.kontak.judul}
                  onChange={(v) => patchSection('kontak', { judul: v })}
                />
              </div>
              <TextArea
                label="Subjudul"
                value={settings.kontak.subjudul}
                onChange={(v) => patchSection('kontak', { subjudul: v })}
                rows={2}
              />
            </GroupPanel>

            <GroupPanel title="Data Kontak">
              <TextInput
                label="Alamat Lengkap"
                value={settings.kontak.alamat}
                onChange={(v) => patchSection('kontak', { alamat: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Email"
                  value={settings.kontak.email}
                  onChange={(v) => patchSection('kontak', { email: v })}
                />
                <TextInput
                  label="No. Telepon"
                  value={settings.kontak.telepon}
                  onChange={(v) => patchSection('kontak', { telepon: v })}
                />
                <TextInput
                  label="No. WhatsApp"
                  value={settings.kontak.whatsapp}
                  onChange={(v) => patchSection('kontak', { whatsapp: v })}
                />
                <TextInput
                  label="Jam Operasional"
                  value={settings.kontak.jamOperasional}
                  onChange={(v) => patchSection('kontak', { jamOperasional: v })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="URL Instagram"
                  value={settings.kontak.instagram}
                  onChange={(v) => patchSection('kontak', { instagram: v })}
                />
                <TextInput
                  label="URL Facebook"
                  value={settings.kontak.facebook}
                  onChange={(v) => patchSection('kontak', { facebook: v })}
                />
                <TextInput
                  label="URL YouTube"
                  value={settings.kontak.youtube}
                  onChange={(v) => patchSection('kontak', { youtube: v })}
                />
                <TextInput
                  label="URL LinkedIn"
                  value={settings.kontak.linkedin}
                  onChange={(v) => patchSection('kontak', { linkedin: v })}
                />
              </div>
            </GroupPanel>

            <GroupPanel title="Label Info Kontak">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Label Alamat"
                  value={settings.kontak.labelAlamat}
                  onChange={(v) => patchSection('kontak', { labelAlamat: v })}
                />
                <TextInput
                  label="Label Telepon"
                  value={settings.kontak.labelTelepon}
                  onChange={(v) => patchSection('kontak', { labelTelepon: v })}
                />
                <TextInput
                  label="Label Email"
                  value={settings.kontak.labelEmail}
                  onChange={(v) => patchSection('kontak', { labelEmail: v })}
                />
                <TextInput
                  label="Label Jam Operasional"
                  value={settings.kontak.labelJam}
                  onChange={(v) => patchSection('kontak', { labelJam: v })}
                />
              </div>
            </GroupPanel>

            <ObjectListEditor
              label="Langkah Pendaftaran"
              items={settings.kontak.langkahList || []}
              onChange={(next) => patchSection('kontak', { langkahList: next })}
              createItem={() => ({ judul: 'Langkah Baru', deskripsi: '' })}
              addLabel="Tambah Langkah"
              summaryLabel={(item) => item.judul || 'Tanpa judul'}
              renderItem={(item, update) => (
                <>
                  <TextInput
                    label="Judul Langkah"
                    value={item.judul}
                    onChange={(v) => update({ judul: v })}
                  />
                  <TextArea
                    label="Deskripsi Langkah"
                    value={item.deskripsi}
                    onChange={(v) => update({ deskripsi: v })}
                    rows={2}
                  />
                </>
              )}
            />

            <GroupPanel title="Formulir Konsultasi">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Form"
                  value={settings.kontak.formJudul}
                  onChange={(v) => patchSection('kontak', { formJudul: v })}
                />
                <TextInput
                  label="Subjudul Form"
                  value={settings.kontak.formSubjudul}
                  onChange={(v) => patchSection('kontak', { formSubjudul: v })}
                />
                <TextInput
                  label="Label Nama"
                  value={settings.kontak.formNamaLabel}
                  onChange={(v) => patchSection('kontak', { formNamaLabel: v })}
                />
                <TextInput
                  label="Placeholder Nama"
                  value={settings.kontak.formNamaPlaceholder}
                  onChange={(v) => patchSection('kontak', { formNamaPlaceholder: v })}
                />
                <TextInput
                  label="Label Email"
                  value={settings.kontak.formEmailLabel}
                  onChange={(v) => patchSection('kontak', { formEmailLabel: v })}
                />
                <TextInput
                  label="Placeholder Email"
                  value={settings.kontak.formEmailPlaceholder}
                  onChange={(v) => patchSection('kontak', { formEmailPlaceholder: v })}
                />
                <TextInput
                  label="Label No. WhatsApp"
                  value={settings.kontak.formTeleponLabel}
                  onChange={(v) => patchSection('kontak', { formTeleponLabel: v })}
                />
                <TextInput
                  label="Placeholder No. WhatsApp"
                  value={settings.kontak.formTeleponPlaceholder}
                  onChange={(v) => patchSection('kontak', { formTeleponPlaceholder: v })}
                />
                <TextInput
                  label="Label Subjek"
                  value={settings.kontak.formSubjekLabel}
                  onChange={(v) => patchSection('kontak', { formSubjekLabel: v })}
                />
                <TextInput
                  label="Label Pesan"
                  value={settings.kontak.formPesanLabel}
                  onChange={(v) => patchSection('kontak', { formPesanLabel: v })}
                />
                <TextInput
                  label="Placeholder Pesan"
                  value={settings.kontak.formPesanPlaceholder}
                  onChange={(v) => patchSection('kontak', { formPesanPlaceholder: v })}
                />
                <TextInput
                  label="Teks Tombol Kirim"
                  value={settings.kontak.formTombolTeks}
                  onChange={(v) => patchSection('kontak', { formTombolTeks: v })}
                />
              </div>
              <ListEditor
                label="Opsi Subjek / Jenjang"
                items={settings.kontak.formSubjekOptions || []}
                onChange={(next) => patchSection('kontak', { formSubjekOptions: next })}
                addLabel="Tambah Opsi"
              />
              <TextArea
                label="Prefix Pesan WhatsApp"
                value={settings.kontak.formWaPrefix}
                onChange={(v) => patchSection('kontak', { formWaPrefix: v })}
                rows={2}
              />
              <TextArea
                label="Pesan Sukses"
                value={settings.kontak.formFeedback}
                onChange={(v) => patchSection('kontak', { formFeedback: v })}
                rows={2}
              />
              <TextArea
                label="Pesan Gagal"
                value={settings.kontak.formError}
                onChange={(v) => patchSection('kontak', { formError: v })}
                rows={2}
              />
            </GroupPanel>

            <GroupPanel title="Aside WhatsApp & Email">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextInput
                  label="Judul Aside"
                  value={settings.kontak.asideJudul}
                  onChange={(v) => patchSection('kontak', { asideJudul: v })}
                />
                <TextInput
                  label="Subjudul Aside"
                  value={settings.kontak.asideSubjudul}
                  onChange={(v) => patchSection('kontak', { asideSubjudul: v })}
                />
                <TextInput
                  label="Teks Tombol WhatsApp"
                  value={settings.kontak.asideWaTeks}
                  onChange={(v) => patchSection('kontak', { asideWaTeks: v })}
                />
                <TextInput
                  label="Teks Tombol Email"
                  value={settings.kontak.asideEmailTeks}
                  onChange={(v) => patchSection('kontak', { asideEmailTeks: v })}
                />
                <TextInput
                  label="Subjek Email"
                  value={settings.kontak.asideEmailSubject}
                  onChange={(v) => patchSection('kontak', { asideEmailSubject: v })}
                />
              </div>
              <TextArea
                label="Pesan WhatsApp Aside"
                value={settings.kontak.asideWaPesan}
                onChange={(v) => patchSection('kontak', { asideWaPesan: v })}
                rows={2}
              />
              <TextArea
                label="Isi Email Aside"
                value={settings.kontak.asideEmailBody}
                onChange={(v) => patchSection('kontak', { asideEmailBody: v })}
                rows={2}
              />
            </GroupPanel>
          </div>
        );

      case 'footer':
        return (
          <div className="space-y-4">
            <GroupPanel title="Identitas & Copyright">
              <TextArea
                label="Deskripsi Footer"
                value={settings.footer.deskripsi}
                onChange={(v) => patchSection('footer', { deskripsi: v })}
                rows={2}
              />
              <TextInput
                label="Teks Copyright"
                value={settings.footer.copyright}
                onChange={(v) => patchSection('footer', { copyright: v })}
              />
              <TextInput
                label="Teks Kembali ke Atas"
                value={settings.footer.kembaliKeAtas}
                onChange={(v) => patchSection('footer', { kembaliKeAtas: v })}
              />
            </GroupPanel>

            <GroupPanel title="Kolom Tautan Halaman">
              <TextInput
                label="Judul Kolom Halaman"
                value={settings.footer.judulHalaman}
                onChange={(v) => patchSection('footer', { judulHalaman: v })}
              />
              <ObjectListEditor
                label="Tautan Halaman"
                items={settings.footer.halamanLinks || []}
                onChange={(next) => patchSection('footer', { halamanLinks: next })}
                createItem={() => ({ label: 'Tautan Baru', href: '#' })}
                addLabel="Tambah Tautan"
                summaryLabel={(item) => `${item.label || 'Tanpa label'} → ${item.href || '-'}`}
                renderItem={(item, update) => (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      label="Label"
                      value={item.label}
                      onChange={(v) => update({ label: v })}
                    />
                    <TextInput
                      label="Link"
                      value={item.href}
                      onChange={(v) => update({ href: v })}
                    />
                  </div>
                )}
              />
            </GroupPanel>

            <GroupPanel title="Kolom Portal & Program">
              <TextInput
                label="Judul Kolom Portal"
                value={settings.footer.judulPortal}
                onChange={(v) => patchSection('footer', { judulPortal: v })}
              />
              <ObjectListEditor
                label="Tautan Portal & Program"
                items={settings.footer.portalLinks || []}
                onChange={(next) => patchSection('footer', { portalLinks: next })}
                createItem={() => ({
                  label: 'Tautan Baru',
                  href: '#',
                  highlight: false,
                  waMessage: '',
                })}
                addLabel="Tambah Tautan"
                summaryLabel={(item) => `${item.label || 'Tanpa label'} → ${item.href || '-'}`}
                renderItem={(item, update) => (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <TextInput
                        label="Label"
                        value={item.label}
                        onChange={(v) => update({ label: v })}
                      />
                      <TextInput
                        label="Link (isi 'whatsapp' untuk buka WA)"
                        value={item.href}
                        onChange={(v) => update({ href: v })}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(item.highlight)}
                        onChange={(e) => update({ highlight: e.target.checked })}
                      />
                      Sorot sebagai tautan utama
                    </label>
                    <TextArea
                      label="Pesan WhatsApp (jika link = whatsapp)"
                      value={item.waMessage || ''}
                      onChange={(v) => update({ waMessage: v })}
                      rows={2}
                    />
                  </>
                )}
              />
            </GroupPanel>

            <TextInput
              label="Judul Kolom Kontak"
              value={settings.footer.judulKontak}
              onChange={(v) => patchSection('footer', { judulKontak: v })}
            />
          </div>
        );

      default:
        return null;
    }
  }

  if (embedded) {
    return (
      <div className="cms-studio-panel-compact space-y-4 pt-1">
        {output && (
          <div
            className={`p-3 rounded-xl text-[11px] font-medium border flex items-start gap-2 ${
              output.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : output.type === 'err'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            {output.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-px" />}
            {output.type === 'err' && <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />}
            {output.type === 'info' && <RefreshCw className="w-4 h-4 shrink-0 mt-px" />}
            <span>{output.text}</span>
          </div>
        )}

        {settings.kode_landing?.aktif && (
          <div className="p-3 rounded-xl text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 space-y-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
              <span>
                Mode <strong>Kode Kustom</strong> sedang aktif. Website publik memakai kode kustom;
                preview menampilkan landing visual.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setKodeAktif(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 font-bold text-amber-800 hover:bg-amber-100"
            >
              <Power className="w-3.5 h-3.5" /> Nonaktifkan Mode Kode Kustom
            </button>
          </div>
        )}

        {renderSection()}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          Section aktif: <strong className="text-slate-700">{sectionMeta.label}</strong> · perubahan
          tampil langsung di preview kanan (belum tersimpan).
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {dirty ? (
            <span className="text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              ● Ada perubahan belum disimpan
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              ✓ Semua tersimpan
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Draft
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold edua-btn-primary disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
          </button>
        </div>
      </div>

      {output && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium border flex items-center gap-2 ${
            output.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : output.type === 'err'
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          {output.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {output.type === 'err' && <AlertTriangle className="w-4 h-4 shrink-0" />}
          {output.type === 'info' && <RefreshCw className="w-4 h-4 shrink-0" />}
          <span>{output.text}</span>
        </div>
      )}

      {settings.kode_landing?.aktif && (
        <div className="p-3.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 flex flex-wrap items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="flex-1 min-w-[220px]">
            Mode <strong>Kode Kustom</strong> sedang aktif, jadi website publik memakai kode kustom
            (bukan landing visual). Preview di kanan menampilkan landing visual.
          </span>
          <button
            type="button"
            onClick={() => setKodeAktif(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-bold text-amber-800 hover:bg-amber-100"
          >
            <Power className="w-3.5 h-3.5" /> Nonaktifkan Mode Kode Kustom
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">{sectionMeta.label}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">{sectionMeta.description}</p>
        </div>
        <div className="p-5 space-y-4">{renderSection()}</div>
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold edua-btn-primary disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default VisualSectionEditor;
