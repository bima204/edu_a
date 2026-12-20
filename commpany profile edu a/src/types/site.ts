export interface TemaSettings {
  primaryColor: string;
  primaryDark: string;
  accentColor: string;
  btnStart: string;
  btnEnd: string;
  btnText: string;
  waveLeft: string;
  waveRight: string;
}

export interface UmumSettings {
  namaBrand: string;
  tagline: string;
  logoUrl: string;
  faviconUrl?: string;
}

export interface HeroSettings {
  eyebrow: string;
  judul: string;
  subjudul: string;
  badgeList: string[];
  gambarHeroUrl: string;
  modeKartuKanan: 'preview' | 'gambar';
  judulKartuPreview: string;
  subjudulKartuPreview: string;
}

export interface TombolSettings {
  navTeks: string;
  navLink: string;
  navBg: string;
  navText: string;
  ctaUtamaTeks: string;
  ctaUtamaLink: string;
  ctaUtamaTampil: boolean;
  ctaSekunderTeks: string;
  ctaSekunderLink: string;
  ctaSekunderTampil: boolean;
  ctaSekunderBg: string;
  ctaSekunderText: string;
  ctaSekunderBorder: string;
}

export interface TentangSettings {
  eyebrow: string;
  judul: string;
  deskripsi: string;
  paragraf2: string;
  gambarUrl: string;
  poinKeunggulan: string[];
}

export interface VisiMisiSettings {
  eyebrow: string;
  judulSection: string;
  visiJudul: string;
  visiIsi: string;
  misiJudul: string;
  misiList: string[];
}

export interface StatItem {
  angka: string;
  label: string;
}

export interface StatistikSettings {
  items: StatItem[];
}

export interface CtaSettings {
  judul: string;
  subjudul: string;
  tombolTeks: string;
  tombolLink: string;
  tombolBg: string;
  tombolText: string;
}

export interface KontakSettings {
  eyebrow: string;
  judul: string;
  subjudul: string;
  alamat: string;
  email: string;
  telepon: string;
  whatsapp: string;
  jamOperasional: string;
  instagram: string;
  facebook: string;
  youtube: string;
  linkedin: string;
}

export interface FooterSettings {
  deskripsi: string;
  copyright: string;
}

export interface SiteSettings {
  umum: UmumSettings;
  tema: TemaSettings;
  hero: HeroSettings;
  tombol: TombolSettings;
  tentang: TentangSettings;
  visi_misi: VisiMisiSettings;
  statistik: StatistikSettings;
  cta: CtaSettings;
  kontak: KontakSettings;
  footer: FooterSettings;
}

export interface FiturItem {
  id: number;
  judul: string;
  deskripsi: string;
  ikon: string;
  kategori: string;
  warna_badge: string;
  urutan: number;
  status_aktif: number;
}

export interface GaleriItem {
  id: number;
  judul: string;
  kategori: string;
  deskripsi: string;
  url_gambar: string;
  urutan: number;
  status_aktif: number;
}

export interface PesanItem {
  id: number;
  nama: string;
  email: string;
  telepon: string;
  subjek: string;
  pesan: string;
  sudah_dibaca: number;
  dibuat_pada: string;
}

export interface PublicSiteData {
  settings: SiteSettings;
  fitur: FiturItem[];
  galeri: GaleriItem[];
}
