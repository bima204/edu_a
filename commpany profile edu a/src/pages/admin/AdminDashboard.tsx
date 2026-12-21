import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Image as ImageIcon,
  Mail,
  Palette,
  MousePointerClick,
  Target,
  ExternalLink,
  ArrowRight,
  BellRing,
} from 'lucide-react';
import api from '@/services/api';

interface DashboardStats {
  totalFitur: number;
  totalGaleri: number;
  totalPesan: number;
  pesanBelumDibaca: number;
  recentMessages: Array<{
    id: number;
    nama: string;
    email: string;
    subjek: string;
    sudah_dibaca: number;
    dibuat_pada: string;
  }>;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => {
        if (res.data?.success) setStats(res.data.data);
      })
      .catch(console.error);
  }, []);

  const cards = [
    { label: 'Total Fitur / Layanan', value: stats?.totalFitur ?? 0, icon: Layers, color: 'text-blue-600 bg-blue-50' },
    { label: 'Foto Galeri', value: stats?.totalGaleri ?? 0, icon: ImageIcon, color: 'text-indigo-600 bg-indigo-50' },
  ];

  const shortcuts = [
    { to: '/admin/tema', title: 'Warna & Tema', desc: 'Atur warna tombol, aksen merah, biru, dan gelombang.', icon: Palette },
    { to: '/admin/hero', title: 'Hero, Logo & Tombol', desc: 'Ganti logo, foto hero, teks utama, dan tombol CTA.', icon: MousePointerClick },
    { to: '/admin/profil', title: 'Profil, Visi & Misi', desc: 'Ubah deskripsi perusahaan, foto tentang, visi & misi.', icon: Target },
    { to: '/admin/galeri', title: 'Galeri Foto', desc: 'Upload dan kelola dokumentasi kegiatan EduA.', icon: ImageIcon },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dashboard Admin</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola seluruh konten company profile EduA Indonesia dari satu tempat.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary self-start"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Lihat Website</span>
        </a>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{c.value}</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Shortcuts */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Akses Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.to}
                to={s.to}
                className="group bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-blue-300 shadow-xs flex items-start gap-4 transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 group-hover:text-blue-700 flex items-center justify-between">
                    <span>{s.title}</span>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{s.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
