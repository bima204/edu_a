import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Image as ImageIcon,
  Star,
  Users,
  Palette,
  MousePointerClick,
  Target,
  ExternalLink,
  ArrowRight,
  Sparkles,
  BookOpen,
  Phone,
  Building2,
} from 'lucide-react';
import api from '@/services/api';

interface DashboardStats {
  totalFitur: number;
  totalGaleri: number;
  totalTutor?: number;
  totalUlasan?: number;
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
    { label: 'Tutor Publik', value: stats?.totalTutor ?? 0, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Ulasan Siswa', value: stats?.totalUlasan ?? 0, icon: Star, color: 'text-amber-600 bg-amber-50' },
  ];

  const shortcuts = [
    { to: '/admin/akun/hero', title: 'Hero & Galeri Utama', desc: 'Atur teks banner utama, form konsultasi, dan badge hero.', icon: MousePointerClick },
    { to: '/admin/akun/keunggulan', title: 'Keunggulan & Bento Visual', desc: 'Edit seluruh teks, jadwal, dan foto avatar pada 4 kartu Bento.', icon: Sparkles },
    { to: '/admin/akun/tutor_ulasan', title: 'Tutor & Ulasan Siswa', desc: 'Tambah/edit data tutor, upload foto tutor, dan kelola ulasan.', icon: Users },
    { to: '/admin/akun/galeri', title: 'Galeri Foto', desc: 'Upload, ganti, dan kelola dokumentasi kegiatan EduA.', icon: ImageIcon },
    { to: '/admin/akun/program', title: 'Program Belajar', desc: 'Kelola tab program, gambar, tags, dan kartu layanan.', icon: BookOpen },
    { to: '/admin/akun/tentang', title: 'Tentang, Visi & Misi', desc: 'Ubah deskripsi perusahaan, foto tentang, dan avatar orbit.', icon: Target },
    { to: '/admin/akun/umum', title: 'Brand, Logo & Tema', desc: 'Ganti logo, favicon, nama brand, dan palet warna situs.', icon: Building2 },
    { to: '/admin/akun/kontak', title: 'Kontak, CTA & Footer', desc: 'Atur WhatsApp, alamat, media sosial, dan tautan footer.', icon: Phone },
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
