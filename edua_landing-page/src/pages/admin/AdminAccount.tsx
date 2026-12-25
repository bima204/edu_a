import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  CheckCircle2,
  Code2,
  UserCog,
  LayoutTemplate,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  Rocket,
  ChevronDown,
  ChevronRight,
  X,
  Menu,
  Sparkles,
  PanelTop,
  FileText,
  Layers,
  Star,
  PanelBottom,
  BookOpen,
  Target,
  Image as ImageIcon,
  Megaphone,
  Phone,
  Palette,
  MousePointerClick,
  Award,
  BarChart3,
  Building2,
  Puzzle,
  Files,
  Settings,
  Plus,
  RotateCcw,
  LogOut,
  ExternalLink,
  Eye,
  User,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  Info,
  PanelLeftOpen,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import VisualSectionEditor, {
  SECTION_IDS,
  type SectionId,
} from '@/pages/admin/VisualSectionEditor';
import LandingCodeEditor from '@/pages/admin/LandingCodeEditor';
import { VisualCmsProvider, useVisualCms } from '@/pages/admin/visualCmsContext';
import LiveLandingPreview, { type DeviceMode } from '@/pages/admin/LiveLandingPreview';

type StudioTab = 'konten' | 'desain' | 'pengaturan';
type StudioSectionId = SectionId | 'kode' | 'akun';

interface StudioRowMeta {
  id: StudioSectionId;
  label: string;
  hint: string;
  icon: any;
}

const TAB_META: Array<{ id: StudioTab; label: string; icon: any }> = [
  { id: 'konten', label: 'Konten', icon: FileText },
  { id: 'desain', label: 'Desain', icon: Palette },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

const TAB_SECTIONS: Record<StudioTab, StudioRowMeta[]> = {
  konten: [
    { id: 'hero', label: 'Hero Section', hint: 'Judul, badge & CTA', icon: Sparkles },
    { id: 'header', label: 'Logo & Navigasi', hint: 'Menu & tombol masuk', icon: PanelTop },
    { id: 'tentang', label: 'Tentang Kami', hint: 'Cerita & profil brand', icon: FileText },
    { id: 'keunggulan', label: 'Fitur Unggulan', hint: 'Program & fitur', icon: Layers },
    { id: 'tutor_ulasan', label: 'Testimoni', hint: 'Ulasan siswa', icon: Star },
    { id: 'footer', label: 'Footer', hint: 'Tautan & sosial', icon: PanelBottom },
    { id: 'program', label: 'Program Belajar', hint: 'Paket & layanan', icon: BookOpen },
    { id: 'visi_misi', label: 'Visi & Misi', hint: 'Arah & tujuan', icon: Target },
    { id: 'galeri', label: 'Galeri', hint: 'Foto kegiatan', icon: ImageIcon },
    { id: 'cta', label: 'Banner CTA', hint: 'Ajakan bertindak', icon: Megaphone },
    { id: 'kontak', label: 'Kontak', hint: 'WhatsApp & alamat', icon: Phone },
  ],
  desain: [
    { id: 'tema', label: 'Warna & Tema', hint: 'Palet & gradasi', icon: Palette },
    { id: 'tombol', label: 'Tombol & Link', hint: 'Gaya tombol', icon: MousePointerClick },
    { id: 'logo_klien', label: 'Logo Klien', hint: 'Mitra & sekolah', icon: Award },
    { id: 'statistik', label: 'Statistik', hint: 'Angka pencapaian', icon: BarChart3 },
  ],
  pengaturan: [
    { id: 'umum', label: 'Brand & Logo', hint: 'Identitas situs', icon: Building2 },
    { id: 'kode', label: 'Kode Lanjutan', hint: 'HTML, CSS & JS', icon: Code2 },
    { id: 'akun', label: 'Akun Admin', hint: 'Profil & keamanan', icon: UserCog },
  ],
};

const ALL_STUDIO_SECTIONS: StudioRowMeta[] = [
  ...TAB_SECTIONS.konten,
  ...TAB_SECTIONS.desain,
  ...TAB_SECTIONS.pengaturan,
];

const TOP_DEVICES: Array<{ id: DeviceMode; icon: any; title: string }> = [
  { id: 'desktop', icon: Monitor, title: 'Tampilan Desktop' },
  { id: 'tablet', icon: Tablet, title: 'Tampilan Tablet' },
  { id: 'mobile', icon: Smartphone, title: 'Tampilan Handphone' },
];

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ key: string; label: string; hint: string; icon: any; to: string }>;
}> = [
  {
    title: 'Workspace',
    items: [
      {
        key: 'editor',
        label: 'Editor',
        hint: 'Kontrol halaman',
        icon: LayoutTemplate,
        to: '/admin/akun/hero',
      },
      {
        key: 'pages',
        label: 'Halaman',
        hint: 'Menu & navigasi',
        icon: Files,
        to: '/admin/akun/header',
      },
      {
        key: 'assets',
        label: 'Aset',
        hint: 'Galeri & media',
        icon: ImageIcon,
        to: '/admin/akun/galeri',
      },
    ],
  },
  {
    title: 'Kustomisasi',
    items: [
      {
        key: 'tema',
        label: 'Warna & Tema',
        hint: 'Palet brand',
        icon: Palette,
        to: '/admin/akun/tema',
      },
      {
        key: 'umum',
        label: 'Brand & Logo',
        hint: 'Identitas situs',
        icon: Building2,
        to: '/admin/akun/umum',
      },
      {
        key: 'integrations',
        label: 'Kode Lanjutan',
        hint: 'HTML, CSS & JS',
        icon: Puzzle,
        to: '/admin/akun/kode',
      },
    ],
  },
  {
    title: 'Akun',
    items: [
      {
        key: 'akun',
        label: 'Akun Admin',
        hint: 'Profil & keamanan',
        icon: UserCog,
        to: '/admin/akun/akun',
      },
    ],
  },
];

interface StoredAdminProfile {
  nama_lengkap?: string;
  email?: string;
}

function readStoredProfile(): StoredAdminProfile {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || '{}');
  } catch {
    return {};
  }
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'EA';
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'EA'
  );
}

function tabForSection(section: StudioSectionId): StudioTab {
  for (const tab of TAB_META) {
    if (TAB_SECTIONS[tab.id].some((row) => row.id === section)) return tab.id;
  }
  return 'konten';
}

function sidebarActiveKey(section: StudioSectionId): string {
  if (section === 'kode') return 'integrations';
  if (section === 'akun') return 'akun';
  if (section === 'galeri') return 'assets';
  if (section === 'umum') return 'umum';
  if (section === 'header') return 'pages';
  if (section === 'tema') return 'tema';
  return 'editor';
}

function AdminAccountPanel() {
  const navigate = useNavigate();
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [passwordLama, setPasswordLama] = useState('');
  const [passwordBaru, setPasswordBaru] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .get('/auth/profile')
      .then((res) => {
        if (!alive) return;
        if (res.data?.success && res.data.data) {
          setNamaLengkap(res.data.data.nama_lengkap || '');
          setEmail(res.data.data.email || '');
        }
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await api.put('/auth/profile', {
        nama_lengkap: namaLengkap,
        email,
        password_lama: passwordLama || undefined,
        password_baru: passwordBaru || undefined,
      });
      if (res.data?.success) {
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.data));
        window.dispatchEvent(new Event('edua-profile-updated'));
        setPasswordLama('');
        setPasswordBaru('');
        setFeedback({ type: 'ok', text: res.data.message || 'Profil berhasil diperbarui.' });
      }
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err.response?.data?.message || 'Gagal memperbarui akun.',
      });
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    navigate('/login', { replace: true });
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100/70';

  return (
    <form id="admin-account-form" onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#142d88] shadow-[0_16px_36px_-26px_rgba(20,45,136,0.65)] ring-1 ring-blue-100">
            <UserCog className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Pengaturan Akun
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Akun Admin
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Perbarui nama, email, atau kata sandi untuk login ke Panel Admin.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Sesi aman
        </span>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3.5 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-[26px] border border-white/90 bg-white/90 shadow-[0_28px_70px_-48px_rgba(20,45,136,0.42)] ring-1 ring-slate-200/60 backdrop-blur-xl">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#142d88] ring-1 ring-blue-100">
            <User className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Informasi Profil</h3>
            <p className="text-[11px] text-slate-400">
              Nama dan email yang digunakan untuk masuk ke panel.
            </p>
          </div>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email Login
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-7">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Keamanan</h3>
            <p className="text-[11px] text-slate-400">
              Ganti kata sandi (opsional) — kosongkan jika tidak ingin mengubahnya.
            </p>
          </div>
        </div>

        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Kata Sandi Lama
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={passwordLama}
                onChange={(e) => setPasswordLama(e.target.value)}
                placeholder="Kosongkan jika tidak mengganti password"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={passwordBaru}
                onChange={(e) => setPasswordBaru(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-white/80 px-5 py-4 sm:px-7">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#142d88] via-[#183595] to-[#1e40af] px-5 py-2.5 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(20,45,136,0.8)] transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Akun'}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/60 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-2xl border border-slate-200/70 bg-white/65 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
        Perubahan akun langsung berlaku setelah tombol Simpan Akun ditekan atau Publish di topbar.
      </p>
    </form>
  );
}

function StudioSidebar({
  activeId,
  visualId,
  dirty,
  logoUrl,
  profile,
  className = '',
  onNavigate,
  onClose,
}: {
  activeId: StudioSectionId;
  visualId: SectionId | null;
  dirty: boolean;
  logoUrl?: string;
  profile: StoredAdminProfile;
  className?: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const activeKey = sidebarActiveKey(activeId);
  const editorTo =
    visualId && !['header', 'galeri', 'tema', 'umum'].includes(visualId)
      ? `/admin/akun/${visualId}`
      : '/admin/akun/hero';
  const displayName = profile.nama_lengkap || 'Admin EduA';
  const displayEmail = profile.email || 'owner@edua.id';
  const initials = initialsFromName(displayName);

  return (
    <aside
      className={`flex-col overflow-hidden rounded-[28px] border border-white/80 bg-white/80 p-3 shadow-[0_28px_70px_-46px_rgba(20,45,136,0.45)] backdrop-blur-xl ${className}`}
    >
      <div className="flex items-center gap-2.5 px-1.5 pb-4 pt-1">
        <EduALogo
          logoUrl={logoUrl}
          size="sm"
          brandName="EduA"
          className="h-8 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">
            EduA CMS
          </p>
          <p className="truncate text-[10px] font-medium text-slate-400">
            Content Studio · v1.0
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            title="Tutup menu"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="cms-studio-scroll min-h-0 flex-1 overflow-y-auto pr-0.5">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div
            key={group.title}
            className={
              groupIndex > 0
                ? 'mt-3 border-t border-slate-200/70 pt-3'
                : ''
            }
          >
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {group.title}
            </p>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeKey === item.key;
                const to = item.key === 'editor' ? editorTo : item.to;
                return (
                  <Link
                    key={item.key}
                    to={to}
                    onClick={onNavigate}
                    title={item.hint}
                    className={`group flex items-center gap-2.5 rounded-2xl px-2 py-2 transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_12px_30px_-22px_rgba(20,45,136,0.65)] ring-1 ring-slate-200/80'
                        : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                        active
                          ? 'bg-gradient-to-br from-[#142d88] to-[#1e40af] text-white shadow-[0_8px_16px_-10px_rgba(20,45,136,0.8)]'
                          : 'border border-slate-200/70 bg-white/80 text-slate-500 group-hover:text-[#142d88]'
                      }`}
                    >
                      <Icon className="h-[15px] w-[15px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`flex items-center gap-1.5 text-xs font-semibold ${
                          active ? 'text-slate-900' : 'text-slate-600'
                        }`}
                      >
                        {item.label}
                        {item.key === 'editor' && dirty && (
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                        {item.hint}
                      </span>
                    </span>
                    {active && (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#142d88]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="mt-3 border-t border-slate-200/70 pt-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-white/70 hover:text-slate-900"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Lihat Website
          <span className="ml-auto text-[10px] font-medium text-slate-400">Publik</span>
        </a>
        <Link
          to="/admin/akun/akun"
          onClick={onNavigate}
          className="mt-1.5 flex items-center gap-2.5 rounded-2xl border border-slate-200/70 bg-white/85 p-2.5 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.45)] transition hover:border-blue-200 hover:bg-white"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#e8f0ff] to-white text-[11px] font-extrabold text-[#142d88] ring-1 ring-blue-100">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-bold text-slate-900">
              {displayName}
            </span>
            <span className="block truncate text-[10px] text-slate-400">
              {displayEmail}
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
      </div>
    </aside>
  );
}

function StudioShell({ activeId }: { activeId: StudioSectionId }) {
  const {
    loading,
    saving,
    settings,
    dirty,
    output,
    setOutput,
    previewData,
    patchSection,
    handleReset,
    handleSave,
  } = useVisualCms();
  const { data } = useSite();
  const navigate = useNavigate();

  const visualId =
    activeId !== 'kode' && activeId !== 'akun' ? (activeId as SectionId) : null;

  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [livePreview, setLivePreview] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>(() => tabForSection(activeId));
  const [collapsedActive, setCollapsedActive] = useState(false);
  const [profile, setProfile] = useState<StoredAdminProfile>(() => readStoredProfile());
  const [quickEdit, setQuickEdit] = useState<{
    sectionKey: keyof typeof settings;
    fieldKey: string;
    label: string;
    value: string;
  } | null>(null);

  function handleVisualSelect({ sectionId, clickedText }: { sectionId: string; clickedText: string }) {
    if (sectionId && sectionId !== activeId) {
      navigate(`/admin/akun/${sectionId}`);
      setPanelOpen(true);
    }
    const clean = clickedText.trim().toLowerCase();
    if (!clean) return;

    const candidateKeys: Array<keyof typeof settings> = [sectionId as keyof typeof settings, 'umum', 'tombol'];
    for (const sKey of candidateKeys) {
      const obj = settings[sKey];
      if (!obj || typeof obj !== 'object') continue;
      for (const [fKey, fVal] of Object.entries(obj)) {
        if (typeof fVal !== 'string' || !fVal.trim()) continue;
        const normVal = fVal.trim().toLowerCase();
        if (normVal === clean || (clean.length >= 4 && (normVal.includes(clean) || clean.includes(normVal)))) {
          setQuickEdit({
            sectionKey: sKey,
            fieldKey: fKey,
            label: `${String(sKey).toUpperCase()} · ${fKey}`,
            value: fVal,
          });
          return;
        }
      }
    }
  }

  useEffect(() => {
    setActiveTab(tabForSection(activeId));
    setCollapsedActive(false);
    setAddMenuOpen(false);
    setSidebarOpen(false);
  }, [activeId]);

  useEffect(() => {
    const syncProfile = () => setProfile(readStoredProfile());
    window.addEventListener('edua-profile-updated', syncProfile);
    window.addEventListener('storage', syncProfile);
    return () => {
      window.removeEventListener('edua-profile-updated', syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const logoUrl = settings.umum.logoUrl || data.settings.umum.logoUrl;

  const activeMeta = useMemo(
    () => ALL_STUDIO_SECTIONS.find((row) => row.id === activeId) || ALL_STUDIO_SECTIONS[0],
    [activeId],
  );
  const activeTabMeta = TAB_META.find((tab) => tab.id === activeTab) || TAB_META[0];
  const ActiveIcon = activeMeta.icon;

  function handleRefreshPreview() {
    setRefreshKey((k) => k + 1);
    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 650);
  }

  function openPreviewTab() {
    try {
      localStorage.setItem('edua_cms_preview', JSON.stringify(previewData));
    } catch {
      /* ignore */
    }
    window.open('/preview', '_blank');
    setPreviewMenuOpen(false);
  }

  async function handlePublish() {
    if (activeId === 'kode') {
      document.querySelector<HTMLButtonElement>('[data-cms-publish="kode"]')?.click();
      return;
    }
    if (activeId === 'akun') {
      const form = document.getElementById('admin-account-form') as HTMLFormElement | null;
      form?.requestSubmit();
      return;
    }
    if (!dirty) {
      setOutput({ type: 'info', text: 'Belum ada perubahan draft untuk dipublikasikan.' });
      return;
    }
    await handleSave();
    setRefreshKey((k) => k + 1);
  }

  const activeRowSections = TAB_SECTIONS[activeTab];
  const otherSections = ALL_STUDIO_SECTIONS.filter(
    (section) => !activeRowSections.some((row) => row.id === section.id),
  );

  return (
    <div className="cms-studio relative flex h-screen min-h-[560px] overflow-hidden bg-[#f0f5ff] text-slate-900">
      {/* Latar dekoratif lembut */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(20,45,136,0.10),transparent_68%)]" />
        <div className="absolute -bottom-32 right-[-80px] h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle_at_center,rgba(227,30,36,0.06),transparent_68%)]" />
        <div className="absolute left-1/3 top-[-180px] h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.10),transparent_70%)]" />
      </div>

      <div className="relative flex h-full min-h-0 w-full gap-2.5 p-2.5 sm:gap-3 sm:p-3 lg:gap-3.5 lg:p-4">
        <StudioSidebar
          activeId={activeId}
          visualId={visualId}
          dirty={dirty}
          logoUrl={logoUrl}
          profile={profile}
          className="hidden h-full w-[222px] shrink-0 lg:flex xl:w-[238px]"
        />

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-slate-900/25 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-y-3 left-3 w-[264px] max-w-[calc(100vw-24px)]">
              <StudioSidebar
                activeId={activeId}
                visualId={visualId}
                dirty={dirty}
                logoUrl={logoUrl}
                profile={profile}
                className="flex h-full w-full"
                onNavigate={() => setSidebarOpen(false)}
                onClose={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[26px] border border-white/80 bg-white/85 shadow-[0_30px_80px_-48px_rgba(20,45,136,0.4)] backdrop-blur-xl sm:rounded-[30px]">
          {/* Topbar */}
          <header className="relative z-40 flex h-[64px] shrink-0 items-center gap-2 border-b border-slate-200/60 bg-white/75 px-3 backdrop-blur-xl sm:h-[70px] sm:gap-3 sm:px-4 lg:px-5">
            <button
              type="button"
              title="Buka menu navigasi"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link to="/admin/akun/hero" className="flex items-center gap-2 lg:hidden">
              <EduALogo logoUrl={logoUrl} size="sm" brandName="EduA" className="h-7" />
              <span className="hidden text-xs font-extrabold tracking-tight text-slate-900 sm:inline">
                EduA CMS
              </span>
            </Link>

            {!panelOpen && (
              <button
                type="button"
                title="Buka Kontrol Halaman"
                onClick={() => setPanelOpen(true)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <div className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#eef4ff] to-white text-[#142d88] ring-1 ring-blue-100">
                <ActiveIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Studio · {activeTabMeta.label}
                </p>
                <p className="max-w-[170px] truncate text-sm font-extrabold tracking-tight text-slate-900 xl:max-w-[220px]">
                  {activeMeta.label}
                </p>
              </div>
            </div>

            {/* Preview dropdown */}
            <div className="relative ml-0 hidden md:block lg:ml-2">
              <button
                type="button"
                onClick={() => setPreviewMenuOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3.5 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-blue-200 hover:bg-white hover:text-slate-900"
              >
                <Monitor className="h-3.5 w-3.5 text-slate-500" />
                <span>Preview</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>
              {previewMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setPreviewMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_28px_70px_-30px_rgba(15,23,42,0.35)]">
                    <button
                      type="button"
                      onClick={openPreviewTab}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#142d88]">
                        <Eye className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex-1">Buka preview di tab baru</span>
                    </button>
                    <a
                      href="/"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setPreviewMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex-1">Lihat website publik</span>
                    </a>
                    <div className="my-1.5 h-px bg-slate-100" />
                    <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Ukuran Preview
                    </p>
                    {TOP_DEVICES.map(({ id, icon: Icon, title }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setDevice(id);
                          setPreviewMenuOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition hover:bg-slate-50 ${
                          device === id ? 'text-[#142d88]' : 'text-slate-600'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {title}
                        {device === id && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#142d88]" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right controls */}
            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold xl:inline-flex ${
                  dirty
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    dirty ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                {dirty ? 'Draft' : 'Published'}
              </span>

              <div className="flex items-center gap-2">
                <span className="hidden text-[11px] font-medium text-slate-500 xl:inline">
                  Live Preview
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={livePreview}
                  aria-label="Aktifkan Live Preview"
                  title={livePreview ? 'Jeda live preview' : 'Aktifkan live preview'}
                  onClick={() => setLivePreview((v) => !v)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    livePreview ? 'bg-[#142d88]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                      livePreview ? 'left-[22px]' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="hidden items-center gap-0.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-1 sm:flex">
                {TOP_DEVICES.map(({ id, icon: Icon, title }) => (
                  <button
                    key={id}
                    type="button"
                    title={title}
                    onClick={() => setDevice(id)}
                    className={`rounded-lg p-1.5 transition-all ${
                      device === id
                        ? 'bg-white text-[#142d88] shadow-sm ring-1 ring-blue-100'
                        : 'text-slate-500 hover:bg-white/80 hover:text-slate-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                title="Refresh preview"
                onClick={handleRefreshPreview}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${spinning ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handlePublish}
                disabled={saving && Boolean(visualId)}
                className="ml-0.5 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#142d88] via-[#183595] to-[#1e40af] px-3 text-xs font-bold text-white shadow-[0_14px_30px_-14px_rgba(20,45,136,0.8)] transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-70 sm:gap-2 sm:px-4"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>{saving && visualId ? 'Menyimpan...' : 'Publish'}</span>
                <ChevronDown className="hidden h-3 w-3 opacity-75 sm:block" />
              </button>
            </div>
          </header>

          <div className="relative flex min-h-0 flex-1 overflow-hidden bg-gradient-to-br from-[#f7faff] via-[#f1f6ff] to-[#fbfdff]">
            {/* Panel Kontrol Halaman */}
            {panelOpen && (
              <aside className="absolute inset-y-0 left-0 z-30 flex w-[300px] shrink-0 flex-col border-r border-slate-200/60 bg-gradient-to-b from-white/95 to-[#f8fbff] shadow-2xl sm:static sm:z-auto sm:w-[352px] sm:shadow-none">
                <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-slate-100/80 px-4 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#142d88] ring-1 ring-blue-100">
                      <Layers className="h-4 w-4" />
                    </span>
                    <div>
                      <h1 className="text-[15px] font-extrabold tracking-tight text-slate-900">
                        Kontrol Halaman
                      </h1>
                      <p className="text-[10px] font-medium text-slate-400">
                        Atur konten landing page
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    title="Tutup panel"
                    onClick={() => setPanelOpen(false)}
                    className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="cms-studio-scroll min-h-0 flex-1 overflow-y-auto px-3.5 pb-5 pt-4 sm:px-4">
                  {/* Kartu halaman */}
                  <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-[0_14px_34px_-26px_rgba(20,45,136,0.45)]">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#142d88] to-[#1e40af] text-white shadow-[0_10px_22px_-14px_rgba(20,45,136,0.8)]">
                      <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-white/90" />
                      <span className="absolute right-1.5 top-1.5 h-1 w-3 rounded-full bg-white/45" />
                      <span className="mt-2 flex flex-col items-center gap-1">
                        <span className="h-0.5 w-6 rounded-full bg-white/80" />
                        <span className="h-0.5 w-4 rounded-full bg-white/55" />
                        <span className="mt-0.5 h-1 w-5 rounded-full bg-red-400" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-extrabold text-slate-900">Beranda</p>
                        <span className="text-[10px] text-slate-400">/</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-400">Landing Page Utama</p>
                      <div
                        className={`mt-1.5 flex items-center gap-1.5 text-[10px] font-bold ${
                          dirty ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            dirty ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        {dirty ? 'Draft belum dipublikasikan' : 'Published'}
                      </div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/70 p-1">
                    {TAB_META.map((tab) => {
                      const active = activeTab === tab.id;
                      const TabIcon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-bold transition-all ${
                            active
                              ? 'bg-white text-[#142d88] shadow-sm ring-1 ring-slate-200/70'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <TabIcon className="h-3.5 w-3.5" />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Accordion sections */}
                  <div className="space-y-2">
                    {activeRowSections.map((row) => {
                      const Icon = row.icon;
                      const isActive = row.id === activeId;
                      return (
                        <div
                          key={row.id}
                          className={`overflow-hidden rounded-2xl border transition-all ${
                            isActive
                              ? 'border-blue-200 bg-white shadow-[0_18px_42px_-30px_rgba(20,45,136,0.55)] ring-1 ring-blue-100/70'
                              : 'border-slate-200/70 bg-white/65 hover:border-blue-200 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 px-3 py-2.5">
                            <Link
                              to={`/admin/akun/${row.id}`}
                              onClick={() => setCollapsedActive(false)}
                              className="flex min-w-0 flex-1 items-center gap-2.5"
                            >
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                                  isActive
                                    ? 'bg-gradient-to-br from-[#eef4ff] to-blue-50 text-[#142d88] ring-1 ring-blue-100'
                                    : 'border border-slate-200/70 bg-white text-slate-500'
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block truncate text-xs font-bold ${
                                    isActive ? 'text-slate-900' : 'text-slate-700'
                                  }`}
                                >
                                  {row.label}
                                </span>
                                <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                                  {row.hint}
                                </span>
                              </span>
                            </Link>
                            {isActive ? (
                              <button
                                type="button"
                                role="switch"
                                aria-checked={!collapsedActive}
                                aria-label={`Tampilkan pengaturan ${row.label}`}
                                onClick={() => setCollapsedActive((v) => !v)}
                                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                                  !collapsedActive ? 'bg-[#142d88]' : 'bg-slate-300'
                                }`}
                              >
                                <span
                                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                                    !collapsedActive ? 'left-[18px]' : 'left-0.5'
                                  }`}
                                />
                              </button>
                            ) : (
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-300">
                                <ChevronDown className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>

                          {isActive && !collapsedActive && (
                            <div className="cms-studio-panel border-t border-slate-100 bg-gradient-to-b from-[#f7faff] to-white px-3.5 pb-4 pt-4">
                              {row.id === 'kode' ? (
                                <div className="space-y-2">
                                  <p className="text-[11px] leading-relaxed text-slate-500">
                                    Editor HTML, CSS, dan JavaScript landing page tersedia di area
                                    kanan. Perubahan baru diterapkan ke website setelah disimpan.
                                  </p>
                                  <p className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#142d88]">
                                    Mode kode kustom:{' '}
                                    {settings.kode_landing?.aktif ? 'AKTIF' : 'NONAKTIF'}
                                  </p>
                                </div>
                              ) : row.id === 'akun' ? (
                                <p className="text-[11px] leading-relaxed text-slate-500">
                                  Perbarui nama, email, dan kata sandi akun admin di area kanan.
                                </p>
                              ) : visualId && row.id === visualId ? (
                                loading ? (
                                  <div className="py-4 text-center text-[11px] text-slate-500">
                                    Memuat Studio Visual CMS...
                                  </div>
                                ) : (
                                  <VisualSectionEditor
                                    key={row.id}
                                    section={visualId}
                                    embedded
                                  />
                                )
                              ) : null}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Tambah Section */}
                  <div className="relative mt-4 flex justify-center">
                    {addMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setAddMenuOpen(false)}
                          aria-hidden="true"
                        />
                        <div className="absolute bottom-full left-1/2 z-30 mb-2 max-h-[320px] w-[278px] -translate-x-1/2 overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_28px_70px_-30px_rgba(15,23,42,0.35)]">
                          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Pilih Section
                          </p>
                          {otherSections.map((row) => {
                            const Icon = row.icon;
                            return (
                              <Link
                                key={row.id}
                                to={`/admin/akun/${row.id}`}
                                onClick={() => setAddMenuOpen(false)}
                                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                              >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate">{row.label}</span>
                                  <span className="block truncate text-[10px] font-medium text-slate-400">
                                    {row.hint}
                                  </span>
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setAddMenuOpen((v) => !v)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/70 px-4 py-2.5 text-[11px] font-bold text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-[#142d88]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Section
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200/60 bg-white/70 px-3 py-2.5 text-[10px] text-slate-400">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        dirty ? 'text-amber-600' : 'text-emerald-600'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          dirty ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                      {dirty ? 'Ada perubahan draft' : 'Semua tersimpan'}
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={!dirty || saving}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset draft
                    </button>
                  </div>
                </div>
              </aside>
            )}

            {/* Area preview / editor */}
            <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
              {visualId ? (
                <>
                  <LiveLandingPreview
                    device={device}
                    live={livePreview}
                    refreshKey={refreshKey}
                    chrome={false}
                    onVisualSelect={handleVisualSelect}
                  />
                  {quickEdit && (
                    <div className="absolute bottom-6 left-1/2 z-40 w-[min(560px,calc(100%-32px))] -translate-x-1/2 rounded-2xl border border-blue-200 bg-white/95 p-3.5 shadow-[0_24px_60px_-20px_rgba(20,45,136,0.45)] backdrop-blur-xl">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#142d88]">
                          Edit Cepat · {quickEdit.label}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handlePublish}
                            disabled={saving}
                            className="rounded-lg bg-[#142d88] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#0f2167] disabled:opacity-50"
                          >
                            {saving ? 'Menyimpan...' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickEdit(null)}
                            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={quickEdit.value.length > 70 ? 3 : 2}
                        autoFocus
                        value={quickEdit.value}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setQuickEdit((prev) => (prev ? { ...prev, value: nextVal } : null));
                          patchSection(quickEdit.sectionKey, { [quickEdit.fieldKey]: nextVal } as any);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-[#142d88] focus:bg-white"
                      />
                    </div>
                  )}
                </>
              ) : activeId === 'kode' ? (
                <div className="cms-studio-panel cms-studio-scroll h-full overflow-y-auto p-4 sm:p-5">
                  <LandingCodeEditor />
                </div>
              ) : (
                <div className="cms-studio-panel cms-studio-scroll h-full overflow-y-auto p-4 sm:p-6">
                  <div className="mx-auto max-w-3xl">
                    <AdminAccountPanel />
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Toast output global */}
      {output && (
        <div
          className={`cms-toast fixed bottom-5 right-5 z-[60] flex max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-[0_24px_60px_-28px_rgba(15,23,42,0.45)] backdrop-blur-xl ${
            output.type === 'ok'
              ? 'border-emerald-200 bg-white/95 text-emerald-700'
              : output.type === 'err'
                ? 'border-red-200 bg-white/95 text-red-700'
                : 'border-blue-200 bg-white/95 text-blue-700'
          }`}
        >
          {output.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : output.type === 'err' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="flex-1 leading-relaxed">{output.text}</span>
          <button
            type="button"
            title="Tutup notifikasi"
            onClick={() => setOutput(null)}
            className="rounded-lg p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminAccount() {
  const { section = '' } = useParams<{ section: string }>();
  const normalizedSection = section === 'fitur' ? 'keunggulan' : section;
  const visualId = SECTION_IDS.includes(normalizedSection as SectionId)
    ? (normalizedSection as SectionId)
    : null;

  if (section === 'fitur') {
    return <Navigate to="/admin/akun/keunggulan" replace />;
  }

  if (section !== 'kode' && section !== 'akun' && !visualId) {
    return <Navigate to="/admin/akun/hero" replace />;
  }

  const activeId: StudioSectionId = visualId ?? (section as 'kode' | 'akun');

  return (
    <VisualCmsProvider>
      <StudioShell activeId={activeId} />
    </VisualCmsProvider>
  );
}

export default AdminAccount;
