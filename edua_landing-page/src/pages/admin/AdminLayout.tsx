import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Palette,
  PanelTop,
  Award,
  BookOpen,
  Star,
  Sparkles,
  MousePointerClick,
  BarChart3,
  Layers,
  FileText,
  Target,
  Image as ImageIcon,
  Megaphone,
  Phone,
  PanelBottom,
  Code2,
  UserCog,
  Users,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

type SidebarItem =
  | { heading: string }
  | { to: string; label: string; icon: any; end?: boolean };

const SIDEBAR_LINKS: SidebarItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/siswa', label: 'Siswa Lokal (Legacy)', icon: Users },
  { heading: 'Full CMS — Landing Page' },
  { to: '/admin/akun/umum', label: 'Brand & Logo', icon: Building2 },
  { to: '/admin/akun/tema', label: 'Warna & Tema', icon: Palette },
  { to: '/admin/akun/header', label: 'Header & Navigasi', icon: PanelTop },
  { to: '/admin/akun/hero', label: 'Hero', icon: Sparkles },
  { to: '/admin/akun/tombol', label: 'Tombol & Link', icon: MousePointerClick },
  { to: '/admin/akun/logo_klien', label: 'Logo Klien', icon: Award },
  { to: '/admin/akun/program', label: 'Program Belajar', icon: BookOpen },
  { to: '/admin/akun/keunggulan', label: 'Keunggulan & Fitur', icon: Layers },
  { to: '/admin/akun/statistik', label: 'Statistik', icon: BarChart3 },
  { to: '/admin/akun/tentang', label: 'Tentang Kami', icon: FileText },
  { to: '/admin/akun/visi_misi', label: 'Visi & Misi', icon: Target },
  { to: '/admin/akun/tutor_ulasan', label: 'Tutor & Ulasan', icon: Star },
  { to: '/admin/akun/galeri', label: 'Galeri', icon: ImageIcon },
  { to: '/admin/akun/cta', label: 'Banner CTA', icon: Megaphone },
  { to: '/admin/akun/kontak', label: 'Kontak', icon: Phone },
  { to: '/admin/akun/footer', label: 'Footer', icon: PanelBottom },
  { heading: 'Lainnya' },
  { to: '/admin/akun/kode', label: 'Kode Lanjutan', icon: Code2 },
  { to: '/admin/akun/akun', label: 'Akun Admin', icon: UserCog },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { data } = useSite();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const rawUser = localStorage.getItem(USER_KEY);
  const user = rawUser ? JSON.parse(rawUser) : { nama_lengkap: 'Admin EduA', email: 'owner@edua.id' };

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    navigate('/login', { replace: true });
  }

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/80">
      <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2">
          <EduALogo logoUrl={data.settings.umum.logoUrl} size="sm" brandName="EduA" />
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            CMS
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SIDEBAR_LINKS.map((item, idx) => {
          if ('heading' in item) {
            return (
              <div
                key={`heading-${idx}`}
                className="px-3.5 pt-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"
              >
                {item.heading}
              </div>
            );
          }
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200/80 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Lihat Website</span>
        </a>
        <div className="px-2 py-1.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-800 truncate">{user.nama_lengkap}</div>
            <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-slate-800">Panel Admin EduA</span>
          <a href="/" target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600">
            Web
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
