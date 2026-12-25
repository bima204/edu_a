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
  skipLinkTeks: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface HeaderSettings {
  navItems: NavItem[];
  loginTeks: string;
  loginLink: string;
  menuBukaTeks: string;
  menuTutupTeks: string;
}

export interface HeroSettings {
  eyebrow: string;
  judul: string;
  kataPenghubung: string;
  subjudul: string;
  badgeList: string[];
  gambarHeroUrl: string;
  modeKartuKanan: 'preview' | 'gambar';
  judulKartuPreview: string;
  subjudulKartuPreview: string;
  labelNama: string;
  placeholderNama: string;
  tombolKonsultasiTeks: string;
  waPesanKonsultasi: string;
  galeriJudul: string;
  galeriHint: string;
  ratingTeks: string;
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
  avatarUrls: string[];
  orbitLabel: string;
  ratingTeks: string;
  poinKeunggulan: string[];
}

export interface VisiMisiSettings {
  eyebrow: string;
  judulSection: string;
  visiJudul: string;
  visiIsi: string;
  visiBadge: string;
  visiPenutup: string;
  misiJudul: string;
  misiBadge: string;
  misiList: string[];
}

export interface StatItem {
  angka: string;
  label: string;
}

export interface StatistikSettings {
  items: StatItem[];
}

export interface LogoKlienItem {
  nama: string;
  huruf: string;
  warna: string;
  hoverColor: string;
  logoUrl?: string;
}

export interface LogoKlienSettings {
  judulPrefix: string;
  judulHighlight: string;
  judulSuffix: string;
  catatan: string;
  items: LogoKlienItem[];
}

export interface ProgramCard {
  badge: string;
  judul: string;
  deskripsi: string;
  footerIcon: string;
  footerTeks: string;
}

export interface ProgramTab {
  id: string;
  label: string;
  gambarUrl: string;
  gambarAlt: string;
  levelNote: string;
  tags: string[];
  ctaLabel: string;
  waMessage: string;
  cards: ProgramCard[];
}

export interface ProgramSettings {
  judul: string;
  judulAksen: string;
  konsultasiTeks: string;
  konsultasiWaMessage: string;
  items: ProgramTab[];
}

export interface KeunggulanBento1 {
  badge: string;
  judul: string;
  deskripsi: string;
  labelKiri: string[];
  labelKanan: string[];
  labelTengah: string;
  labelTengahSub: string;
}

export interface KeunggulanBento2 {
  badge: string;
  judul: string;
  status: string;
  hari: string[];
  jam: string[];
  chipLabels: string[];
  footerKiri: string;
  footerKanan: string;
}

export interface KatalogFilterItem {
  label: string;
  value: string;
}

export interface KatalogRow {
  judul: string;
  deskripsi: string;
  ikon: string;
  warna: string;
  jenjang: string;
  filter: string;
  format: string;
}

export interface KeunggulanBento3 {
  badge: string;
  judul: string;
  filterItems: KatalogFilterItem[];
  sortLabel: string;
  countLabel: string;
  kolom: string[];
  rows: KatalogRow[];
  catatanJudul: string;
  catatanIsi: string;
  tanyaJadwalTeks: string;
  tanyaJadwalWaMessage: string;
}

export interface BentoGridAvatar {
  src: string;
  online: boolean;
}

export interface BentoGridClassItem {
  name: string;
  repo: string;
  status: string;
  active: boolean;
}

export interface BentoGridCalendarDay {
  label: string;
  num: string;
  active: boolean;
}

export interface BentoGridCalendarEvent {
  title: string;
  col: number;
  row: number;
  rowSpan?: number;
  variant: 'primary' | 'light' | 'dark' | 'soft' | 'faded';
  avatars: string[];
}

export interface BentoGridSettings {
  card1Judul: string;
  card1Deskripsi: string;
  card1Avatars: BentoGridAvatar[];
  card2Judul: string;
  card2Deskripsi: string;
  card2AppTitle: string;
  card2SearchPlaceholder: string;
  card2ActivityTitle: string;
  card2SortLabel: string;
  card2Classes: BentoGridClassItem[];
  card3Judul: string;
  card3Deskripsi: string;
  card3StudentBadge: string;
  card3StudentPrompt: string;
  card3TutorReply: string;
  card4Judul: string;
  card4Deskripsi: string;
  card4MonthLabel: string;
  card4WeekBadge: string;
  card4Days: BentoGridCalendarDay[];
  card4Hours: string[];
  card4Events: BentoGridCalendarEvent[];
}

export interface KeunggulanSettings {
  judul: string;
  judulAksen: string;
  deskripsi: string;
  bento1: KeunggulanBento1;
  bento2: KeunggulanBento2;
  bento3: KeunggulanBento3;
  bentoGrid?: BentoGridSettings;
}

export interface TutorUlasanSettings {
  sumberDataTutor?: 'lokal' | 'management';
  sumberDataUlasan?: 'lokal' | 'management';
  tutorEyebrow: string;
  tutorJudul: string;
  tutorJudulAksen: string;
  tutorDeskripsi: string;
  tutorTombolTeks: string;
  tutorTombolLink: string;
  tutorKosongTeks: string;
  sesiLabel: string;
  ulasanEyebrow: string;
  ulasanJudul: string;
  ulasanJudulAksen: string;
  ulasanDeskripsi: string;
  ulasanKosongTeks: string;
  ratingSuffix: string;
  tutorLabelPrefix: string;
}

export interface GaleriSectionSettings {
  eyebrow: string;
  judulBaris1: string;
  judulBaris2: string;
  deskripsi: string;
  infoLabel: string;
  semuaLabel: string;
  footerKiri: string;
  footerKanan: string;
  kosongTeks: string;
}

export interface CtaSettings {
  judul: string;
  subjudul: string;
  tombolTeks: string;
  tombolLink: string;
  tombolBg: string;
  tombolText: string;
  waTeks: string;
  waPesan: string;
}

export interface KontakStep {
  judul: string;
  deskripsi: string;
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
  langkahList: KontakStep[];
  labelAlamat: string;
  labelTelepon: string;
  labelEmail: string;
  labelJam: string;
  formJudul: string;
  formSubjudul: string;
  formNamaLabel: string;
  formNamaPlaceholder: string;
  formEmailLabel: string;
  formEmailPlaceholder: string;
  formTeleponLabel: string;
  formTeleponPlaceholder: string;
  formSubjekLabel: string;
  formSubjekOptions: string[];
  formPesanLabel: string;
  formPesanPlaceholder: string;
  formTombolTeks: string;
  formWaPrefix: string;
  formFeedback: string;
  formError: string;
  asideJudul: string;
  asideSubjudul: string;
  asideWaTeks: string;
  asideWaPesan: string;
  asideEmailTeks: string;
  asideEmailSubject: string;
  asideEmailBody: string;
}

export interface FooterLink {
  label: string;
  href: string;
  highlight?: boolean;
  waMessage?: string;
}

export interface FooterSettings {
  deskripsi: string;
  copyright: string;
  judulHalaman: string;
  halamanLinks: FooterLink[];
  judulPortal: string;
  portalLinks: FooterLink[];
  judulKontak: string;
  kembaliKeAtas: string;
}

export interface KodeLandingSettings {
  aktif: boolean;
  html: string;
  css: string;
  js: string;
}

export interface SiteSettings {
  umum: UmumSettings;
  tema: TemaSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  tombol: TombolSettings;
  tentang: TentangSettings;
  visi_misi: VisiMisiSettings;
  statistik: StatistikSettings;
  logo_klien: LogoKlienSettings;
  program: ProgramSettings;
  keunggulan: KeunggulanSettings;
  tutor_ulasan: TutorUlasanSettings;
  galeri: GaleriSectionSettings;
  cta: CtaSettings;
  kontak: KontakSettings;
  footer: FooterSettings;
  kode_landing: KodeLandingSettings;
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

export interface TutorItem {
  id: number;
  nip: string;
  nama_lengkap: string;
  status_kepegawaian: 'tetap' | 'kontrak' | 'tidak_tetap';
  cabang_nama: string | null;
  total_mengajar: number;
  foto_url?: string | null;
  urutan?: number;
  status_aktif?: number;
}

export interface ReviewItem {
  id: number;
  rating: number;
  komentar: string;
  nama_siswa: string;
  jenjang_siswa: string;
  nama_tutor: string;
  dibuat_pada: string;
  status_tampil?: number;
}

export interface PublicSiteData {
  settings: SiteSettings;
  fitur: FiturItem[];
  galeri: GaleriItem[];
  tutors?: TutorItem[];
  reviews?: ReviewItem[];
  reviewStats?: {
    total: number;
    average_rating: number;
  };
}
