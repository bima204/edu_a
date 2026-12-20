import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '@/services/api';
import type { PublicSiteData, SiteSettings, TemaSettings } from '@/types/site';

export const DEFAULT_TEMA: TemaSettings = {
  primaryColor: '#142d88',
  primaryDark: '#0f2167',
  accentColor: '#e31e24',
  btnStart: '#142d88',
  btnEnd: '#1e40af',
  btnText: '#ffffff',
  waveLeft: '#dbeafe',
  waveRight: '#fee2e2',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  umum: {
    namaBrand: 'EduA Indonesia',
    tagline: 'Bimbingan Belajar SD, SMP, SMA, Mahasiswa & Umum',
    logoUrl: '',
  },
  tema: DEFAULT_TEMA,
  hero: {
    eyebrow: 'SD · SMP · SMA · Mahasiswa · Umum & Pegawai',
    judul: 'Belajar bareng tutor terbaik. Nilai naik, makin percaya diri.',
    subjudul:
      'Bimbingan belajar tatap muka dan online untuk siswa SD, SMP, SMA, mahasiswa, hingga karyawan & umum. Dibimbing tutor ramah dengan jadwal fleksibel.',
    badgeList: [
      'Tutor Sabar & Berpengalaman',
      'Privat & Kelompok Kecil',
      'Tatap Muka atau Online',
    ],
    gambarHeroUrl: '/images/hero-bimbel.jpg',
    modeKartuKanan: 'preview',
    judulKartuPreview: 'Daftar Kelas Trial Gratis',
    subjudulKartuPreview: 'Pilih jenjang belajar dan jadwal yang paling nyaman untukmu.',
  },
  tombol: {
    navTeks: 'Daftar Sekarang',
    navLink: '/daftar',
    navBg: '#142d88',
    navText: '#ffffff',
    ctaUtamaTeks: 'Daftar Kelas Trial',
    ctaUtamaLink: '/daftar',
    ctaUtamaTampil: true,
    ctaSekunderTeks: 'Lihat Program',
    ctaSekunderLink: '#program',
    ctaSekunderTampil: true,
    ctaSekunderBg: '#ffffff',
    ctaSekunderText: '#0f172a',
    ctaSekunderBorder: '#e2e8f0',
  },
  tentang: {
    eyebrow: 'TENTANG EDUA INDONESIA',
    judul: 'Teman Belajar Terpercaya dari SD hingga Dunia Kerja',
    deskripsi:
      'EduA Indonesia adalah lembaga bimbingan belajar yang menghadirkan tutor-tutor berpengalaman, komunikatif, dan sabar untuk mendampingi setiap proses belajar siswa.',
    paragraf2:
      'Tersedia pilihan privat 1-on-1, kelompok kecil, tatap muka di cabang maupun rumah, serta kelas online interaktif untuk SD, SMP, SMA, mahasiswa, dan umum/pegawai.',
    gambarUrl: '/images/program-sma-utbk.jpg',
    poinKeunggulan: [
      'Tersedia untuk SD, SMP, SMA, Mahasiswa & Umum/Pegawai',
      'Tutor terseleksi, ramah, dan menguasai materi',
      'Laporan perkembangan belajar rutin untuk orang tua',
      'Jadwal belajar fleksibel bisa request jam & hari',
    ],
  },
  visi_misi: {
    eyebrow: 'VISI & MISI',
    judulSection: 'Komitmen Kami untuk Masa Depan Pelajar Indonesia',
    visiJudul: 'Visi Kami',
    visiIsi:
      'Menjadi bimbingan belajar pilihan utama keluarga dan profesional Indonesia yang mencetak generasi cerdas, percaya diri, dan siap menghadapi tantangan akademik maupun karier.',
    misiJudul: 'Misi Kami',
    misiList: [
      'Menghadirkan tutor berkualitas yang mengajar dengan sabar, menyenangkan, dan mudah dipahami.',
      'Menyediakan program belajar terstruktur untuk jenjang SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai.',
      'Memberikan fleksibilitas waktu, tempat, dan metode belajar sesuai kebutuhan setiap peserta.',
      'Mendampingi peningkatan nilai rapor, kelulusan ujian, UTBK/SNBT, dan kompetensi kerja secara nyata.',
    ],
  },
  statistik: {
    items: [
      { angka: '5.000+', label: 'Siswa & Alumni' },
      { angka: '180+', label: 'Tutor Aktif' },
      { angka: '95%', label: 'Siswa Naik Nilai' },
      { angka: '45+', label: 'Area & Cabang' },
    ],
  },
  cta: {
    judul: 'Siap Mulai Belajar Bareng Tutor EduA?',
    subjudul:
      'Daftar kelas konsultasi & trial sekarang. Tersedia untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.',
    tombolTeks: 'Daftar Sekarang',
    tombolLink: '/daftar',
    tombolBg: '#ffffff',
    tombolText: '#0f2167',
  },
  kontak: {
    eyebrow: 'PENDAFTARAN & KONTAK',
    judul: 'Konsultasi Program & Jadwal Belajar',
    subjudul:
      'Tanyakan biaya, pilihan tutor, atau jadwal kelas untuk jenjang SD, SMP, SMA, Mahasiswa, maupun Umum & Pegawai. Tim EduA siap membantu.',
    alamat: 'Jl. Pendidikan Raya No. 88, Bandung, Jawa Barat',
    email: 'owner@edua.id',
    telepon: '+62 812-3456-7890',
    whatsapp: '6281234567890',
    jamOperasional: 'Senin - Sabtu, 08.00 - 20.00 WIB',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
    linkedin: 'https://linkedin.com',
  },
  footer: {
    deskripsi:
      'Lembaga bimbingan belajar terpercaya untuk SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai. Belajar lebih nyaman, terarah, dan berprestasi.',
    copyright: '© 2026 EduA Indonesia',
  },
};

export function applyThemeVariables(tema?: Partial<TemaSettings>) {
  const merged = { ...DEFAULT_TEMA, ...(tema || {}) };
  const root = document.documentElement;
  root.style.setProperty('--edua-primary', merged.primaryColor);
  root.style.setProperty('--edua-primary-dark', merged.primaryDark);
  root.style.setProperty('--edua-accent', merged.accentColor);
  root.style.setProperty('--edua-btn-start', merged.btnStart);
  root.style.setProperty('--edua-btn-end', merged.btnEnd);
  root.style.setProperty('--edua-btn-text', merged.btnText);
  root.style.setProperty('--edua-wave-left', merged.waveLeft);
  root.style.setProperty('--edua-wave-right', merged.waveRight);
}

interface SiteContextValue {
  data: PublicSiteData;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData>({
    settings: DEFAULT_SETTINGS,
    fitur: [],
    galeri: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSite = useCallback(async () => {
    try {
      const res = await api.get('/site');
      if (res.data?.success && res.data.data) {
        const incoming = res.data.data;
        const mergedSettings: SiteSettings = {
          umum: { ...DEFAULT_SETTINGS.umum, ...(incoming.settings?.umum || {}) },
          tema: { ...DEFAULT_SETTINGS.tema, ...(incoming.settings?.tema || {}) },
          hero: { ...DEFAULT_SETTINGS.hero, ...(incoming.settings?.hero || {}) },
          tombol: { ...DEFAULT_SETTINGS.tombol, ...(incoming.settings?.tombol || {}) },
          tentang: { ...DEFAULT_SETTINGS.tentang, ...(incoming.settings?.tentang || {}) },
          visi_misi: { ...DEFAULT_SETTINGS.visi_misi, ...(incoming.settings?.visi_misi || {}) },
          statistik: { ...DEFAULT_SETTINGS.statistik, ...(incoming.settings?.statistik || {}) },
          cta: { ...DEFAULT_SETTINGS.cta, ...(incoming.settings?.cta || {}) },
          kontak: { ...DEFAULT_SETTINGS.kontak, ...(incoming.settings?.kontak || {}) },
          footer: { ...DEFAULT_SETTINGS.footer, ...(incoming.settings?.footer || {}) },
        };
        applyThemeVariables(mergedSettings.tema);
        document.title = `${mergedSettings.umum.namaBrand} — ${mergedSettings.umum.tagline}`;
        setData({
          settings: mergedSettings,
          fitur: incoming.fitur || [],
          galeri: incoming.galeri || [],
        });
        setError(null);
      }
    } catch (err) {
      console.error('Failed to fetch site data:', err);
      setError('Gagal terhubung ke server API.');
      applyThemeVariables(DEFAULT_TEMA);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    applyThemeVariables(DEFAULT_TEMA);
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ data, loading, error, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
