import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Facebook,
  Image as ImageIcon,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Send,
  Star,
  Target,
  X,
  Youtube,
} from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import { IconRenderer } from '@/components/common/IconRenderer';
import type { GaleriItem } from '@/types/site';

const NAV_LINKS = [
  { label: 'Program', href: '#program' },
  { label: 'Keunggulan', href: '#fitur' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Visi & Misi', href: '#visi-misi' },
  { label: 'Tutor', href: '#tutor' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
];

const JENJANG_SHOWCASE = [
  {
    badge: 'SD & SMP',
    title: 'Pendampingan Sekolah & PR',
    desc: 'Belajar ceria bersama tutor sabar, fokus paham konsep.',
    image: '/images/program-sd-smp.jpg',
    tags: ['Calistung', 'Matematika', 'IPA'],
    accent: '#e31e24',
  },
  {
    badge: 'SMA & UTBK',
    title: 'Ujian Sekolah & Lolos PTN',
    desc: 'Pendalaman mapel jurusan dan latihan soal UTBK/SNBT.',
    image: '/images/program-sma-utbk.jpg',
    tags: ['Matematika', 'Fisika', 'UTBK'],
    accent: '#142d88',
  },
  {
    badge: 'Mahasiswa & Umum',
    title: 'Kuliah, Bahasa & Karier',
    desc: 'Mentoring fleksibel untuk mahasiswa dan pegawai.',
    image: '/images/program-mahasiswa-umum.jpg',
    tags: ['TOEFL', 'Excel', 'CPNS'],
    accent: '#0f2167',
  },
];

function renderEditorialHeadline(judul: string, accentColor: string) {
  const sentences = judul.split('. ');
  const firstSentence = sentences[0] || judul;
  const restSentences = sentences.slice(1).join('. ');

  const words = firstSentence.trim().split(' ');
  const highlightWord = words.length > 1 ? words.pop()! : '';
  const leadWords = words.join(' ');
  const cleanHighlight = highlightWord.endsWith('.')
    ? highlightWord
    : `${highlightWord}${restSentences ? '.' : ''}`;

  return (
    <h1 className="text-[1.85rem] sm:text-5xl lg:text-[3.5rem] xl:text-[3.9rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-slate-900">
      <span className="text-slate-500 font-bold">{leadWords} </span>
      {cleanHighlight && (
        <span className="relative inline-block text-slate-900 whitespace-nowrap">
          {cleanHighlight}
          <svg
            viewBox="0 0 220 20"
            className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-3 sm:h-4 pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M4 13 C 58 4, 148 3, 216 11"
              stroke={accentColor}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>
      )}
      {restSentences && <span className="block mt-1 text-slate-900">{restSentences}</span>}
    </h1>
  );
}

export function LandingPage() {
  const { data } = useSite();
  const { settings, fitur, galeri } = data;
  const { umum, tema, hero, tombol, tentang, visi_misi, statistik, cta, kontak, footer } = settings;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<GaleriItem | null>(null);
  const [activeCategory, setActiveCategory] = useState('Semua');

  const [form, setForm] = useState({ nama: '', email: '', telepon: '', subjek: '', pesan: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [publicTutors, setPublicTutors] = useState<
    Array<{ id: number; nip: string; nama_lengkap: string; status_kepegawaian: string; cabang_nama: string | null; total_mengajar: number }>
  >([]);
  const [publicReviews, setPublicReviews] = useState<
    Array<{ id: number; rating: number; komentar: string; dibuat_pada: string; nama_siswa: string; jenjang_siswa: string; nama_tutor: string }>
  >([]);
  const [reviewStats, setReviewStats] = useState<{ total: number; average_rating: number }>({
    total: 0,
    average_rating: 0,
  });

  React.useEffect(() => {
    api
      .get('/management/tutors')
      .then((res) => {
        if (Array.isArray(res.data?.tutors)) {
          setPublicTutors(res.data.tutors);
        }
      })
      .catch(() => {});
    api
      .get('/management/reviews')
      .then((res) => {
        if (Array.isArray(res.data?.reviews)) {
          setPublicReviews(res.data.reviews);
        }
        setReviewStats({
          total: Number(res.data?.total || 0),
          average_rating: Number(res.data?.average_rating || 0),
        });
      })
      .catch(() => {});
  }, []);

  const categories = ['Semua', ...Array.from(new Set(galeri.map((g) => g.kategori).filter(Boolean)))];
  const filteredGallery =
    activeCategory === 'Semua' ? galeri : galeri.filter((g) => g.kategori === activeCategory);

  const heroMainImage = hero.gambarHeroUrl || '/images/hero-bimbel.jpg';

  const renderLinkButton = (
    href: string,
    children: React.ReactNode,
    className: string,
    style?: React.CSSProperties
  ) => {
    const isInternal = href.startsWith('/');
    if (isInternal) {
      return (
        <Link to={href} className={className} style={style}>
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        className={className}
        style={style}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noreferrer' : undefined}
      >
        {children}
      </a>
    );
  };

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormFeedback(null);
    try {
      const res = await api.post('/contact', form);
      if (res.data?.success) {
        setFormFeedback({ type: 'ok', text: res.data.message || 'Pesan berhasil dikirim!' });
        setForm({ nama: '', email: '', telepon: '', subjek: '', pesan: '' });
      }
    } catch (err: any) {
      setFormFeedback({
        type: 'err',
        text: err.response?.data?.message || 'Gagal mengirim pesan. Coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Compact Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[70px] flex items-center justify-between gap-4">
          <a href="#beranda" className="flex items-center shrink-0">
            <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} className="sm:h-11" />
          </a>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <Link
              to="/login"
              className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-2.5 py-1.5"
            >
              Masuk
            </Link>

            {renderLinkButton(
              tombol.navLink || '/daftar',
              <>
                <span>{tombol.navTeks || 'Daftar'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>,
              'inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xs',
              {
                backgroundColor: tombol.navBg || tema.primaryDark,
                color: tombol.navText || '#ffffff',
              }
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-slate-100 overflow-hidden"
            >
              <div className="px-4 py-3 grid grid-cols-2 gap-1.5">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION — Clean & Punchy on Mobile & Desktop */}
      <section id="beranda" className="relative edua-hero-bg pt-7 sm:pt-12 lg:pt-14 overflow-hidden">
        {/* Slanted brand ribbon (desktop only so mobile stays super clean) */}
        <div
          className="hidden sm:block pointer-events-none absolute inset-x-[-10%] bottom-[-60px] h-[240px] lg:h-[290px] -rotate-[7deg] origin-center z-0"
          style={{
            background: `linear-gradient(100deg, ${tema.btnStart} 0%, ${tema.primaryColor} 60%, ${tema.btnEnd} 100%)`,
          }}
        >
          <div className="w-full h-1.5 opacity-95" style={{ backgroundColor: tema.accentColor }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pb-10 sm:pb-16 lg:pb-24">
          {/* Eyebrow Pill */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 p-1 pr-3 rounded-full bg-white border border-slate-200/90 shadow-xs mb-4 sm:mb-6"
          >
            <span
              className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold text-white"
              style={{ backgroundColor: tema.accentColor }}
            >
              {umum.namaBrand}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate max-w-[210px] sm:max-w-none">
              SD · SMP · SMA · Mahasiswa · Umum
            </span>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.04 }}
            className="max-w-4xl mb-6 sm:mb-10"
          >
            {renderEditorialHeadline(hero.judul, tema.accentColor)}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            {/* Left Copy & Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-sm sm:text-[17px] text-slate-600 leading-relaxed max-w-md">
                {hero.subjudul}
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {tombol.ctaUtamaTampil &&
                  renderLinkButton(
                    tombol.ctaUtamaLink || '/daftar',
                    <>
                      <span>{tombol.ctaUtamaTeks || 'Daftar Kelas Trial'}</span>
                      <span
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: tema.accentColor }}
                      >
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                    </>,
                    'inline-flex items-center gap-2.5 pl-5 pr-1.5 py-1.5 sm:pl-6 sm:pr-2 sm:py-2 rounded-full text-xs sm:text-sm font-bold shadow-md',
                    {
                      background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
                      color: tema.btnText || '#ffffff',
                    }
                  )}

                {tombol.ctaSekunderTampil &&
                  renderLinkButton(
                    tombol.ctaSekunderLink || '#program',
                    <>
                      <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />
                      <span>{tombol.ctaSekunderTeks || 'Lihat Program'}</span>
                    </>,
                    'inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold border shadow-xs',
                    {
                      backgroundColor: tombol.ctaSekunderBg || '#ffffff',
                      color: tombol.ctaSekunderText || '#0f172a',
                      borderColor: tombol.ctaSekunderBorder || '#e2e8f0',
                    }
                  )}
              </div>

              {/* Readable Badges */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1">
                {(hero.badgeList || []).filter(Boolean).map((badge, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs text-[11px] sm:text-xs font-semibold text-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Right Photo Collage */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="lg:col-span-7 relative"
            >
              <div className="relative sm:min-h-[385px] w-full max-w-[660px] ml-auto">
                <div className="relative sm:absolute right-0 top-0 w-full sm:w-[76%] bg-white p-1.5 sm:p-2 rounded-2xl sm:rounded-3xl edua-mockup-shadow border border-slate-100 z-20">
                  <div className="relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3]">
                    <img
                      src={heroMainImage}
                      alt="Tutor EduA Indonesia membimbing siswa berseragam SMA"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent p-3.5 sm:p-4">
                      <span
                        className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white mb-0.5"
                        style={{ backgroundColor: tema.accentColor }}
                      >
                        Bimbel SMA & UTBK
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-white">
                        Tutor sabar & berpengalaman
                      </p>
                    </div>
                  </div>
                </div>

                {/* Secondary SD/SMP photo (desktop collage) */}
                <div className="hidden sm:block absolute left-0 bottom-[-14px] w-[42%] bg-white p-1.5 rounded-2xl edua-mockup-shadow border border-slate-100 z-30 -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3]">
                    <img
                      src="/images/program-sd-smp.jpg"
                      alt="Tutor EduA membimbing siswa berseragam SD dan SMP"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent p-2.5">
                      <span className="text-[10px] font-bold text-white">Kelas SD & SMP</span>
                    </div>
                  </div>
                </div>

                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 absolute -right-2 -top-6 z-30 bg-white rounded-full pl-2 pr-4 py-1.5 edua-mockup-shadow border border-slate-100"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-slate-900 leading-tight">
                      4.9 / 5.0 Rating
                    </div>
                    <div className="text-[9px] text-slate-400">5.000+ siswa</div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 absolute right-4 -bottom-5 z-30 bg-white rounded-2xl px-3.5 py-2 edua-mockup-shadow border border-slate-100"
                >
                  <div
                    className="w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: tema.primaryDark }}
                  >
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-900 leading-tight">
                      Mahasiswa & Pegawai
                    </div>
                    <div className="text-[10px] text-slate-500">Jadwal fleksibel</div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Compact Statistics */}
      <section className="py-7 sm:py-10 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {(statistik.items || []).map((item, idx) => (
              <div
                key={idx}
                className="text-center p-3.5 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-100"
              >
                <div
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                  style={{ color: idx % 2 === 1 ? tema.accentColor : tema.primaryDark }}
                >
                  {item.angka}
                </div>
                <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Program Jenjang — Clean Photo Cards */}
      <section id="program" className="py-12 sm:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7 sm:mb-10">
            <div>
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1.5"
                style={{ color: tema.accentColor }}
              >
                PROGRAM BELAJAR
              </p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Pilih Jenjang Belajar
              </h2>
            </div>
            <Link
              to="/daftar"
              className="text-xs sm:text-sm font-bold inline-flex items-center gap-1 hover:underline shrink-0"
              style={{ color: tema.primaryDark }}
            >
              <span>Daftar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {JENJANG_SHOWCASE.map((prog) => (
              <div
                key={prog.badge}
                className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 edua-soft-shadow flex flex-col"
              >
                <div className="relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={prog.image}
                    alt={prog.title}
                    className="w-full h-full object-cover object-top"
                  />
                  <span
                    className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shadow-sm"
                    style={{ backgroundColor: prog.accent }}
                  >
                    {prog.badge}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-1">
                    {prog.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mb-3.5 flex-1">{prog.desc}</p>

                  <div className="flex flex-wrap gap-1.5 mb-3.5">
                    {prog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] sm:text-[11px] font-semibold text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to="/daftar"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs sm:text-sm font-bold text-white"
                    style={{ backgroundColor: prog.accent }}
                  >
                    <span>Daftar {prog.badge}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan — Compact 2-col on Mobile */}
      <section id="fitur" className="py-12 sm:py-16 bg-slate-50/70 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-10">
            <p
              className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1.5"
              style={{ color: tema.primaryColor }}
            >
              KELAS & KEUNGGULAN
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Lengkap untuk Semua Kebutuhan
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {fitur.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs"
              >
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{
                    backgroundColor: `${item.warna_badge || tema.primaryColor}14`,
                    color: item.warna_badge || tema.primaryColor,
                  }}
                >
                  <IconRenderer name={item.ikon} className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h3 className="text-xs sm:text-base font-bold text-slate-900 mb-1 leading-snug">
                  {item.judul}
                </h3>
                <p className="text-[11px] sm:text-sm text-slate-500 line-clamp-2 sm:line-clamp-none">
                  {item.deskripsi}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tentang Kami — Concise */}
      <section id="tentang" className="py-12 sm:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl sm:rounded-3xl overflow-hidden edua-card-shadow border border-slate-100 bg-white p-1.5 sm:p-2">
                <img
                  src={tentang.gambarUrl || '/images/program-sma-utbk.jpg'}
                  alt={tentang.judul}
                  className="w-full aspect-[16/10] sm:aspect-[4/3] object-cover object-top rounded-xl sm:rounded-2xl"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1.5"
                style={{ color: tema.accentColor }}
              >
                {tentang.eyebrow}
              </p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
                {tentang.judul}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                {tentang.deskripsi}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(tentang.poinKeunggulan || []).filter(Boolean).map((poin, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <Check
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: tema.accentColor }}
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-700">{poin}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi — Tight & Crisp */}
      <section id="visi-misi" className="py-12 sm:py-16 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-10">
            <p
              className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1.5"
              style={{ color: tema.accentColor }}
            >
              {visi_misi.eyebrow}
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {visi_misi.judulSection}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-7">
            <div
              className="lg:col-span-5 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white edua-card-shadow flex flex-col justify-between"
              style={{
                background: `linear-gradient(145deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 100%)`,
              }}
            >
              <div>
                <Target className="w-7 h-7 mb-3 text-white/90" />
                <h3 className="text-lg sm:text-xl font-extrabold mb-2">{visi_misi.visiJudul}</h3>
                <p className="text-white/90 text-sm sm:text-[15px] leading-relaxed">
                  {visi_misi.visiIsi}
                </p>
              </div>
              <div
                className="mt-5 h-1 w-14 rounded-full"
                style={{ backgroundColor: tema.accentColor }}
              />
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
              <Compass className="w-7 h-7 mb-3" style={{ color: tema.accentColor }} />
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-3">
                {visi_misi.misiJudul}
              </h3>
              <ul className="space-y-2.5 sm:space-y-3">
                {(visi_misi.misiList || []).filter(Boolean).map((misi, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: tema.primaryDark }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-[15px] text-slate-700 leading-relaxed">
                      {misi}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tim Tutor Aktif (Sinkron dari EduA Management) */}
      <section id="tutor" className="py-12 sm:py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span
                className="inline-block px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-2"
                style={{ backgroundColor: `${tema.primaryDark}12`, color: tema.primaryDark }}
              >
                TIM PENGAJAR
              </span>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Tutor Berpengalaman &amp; Tersertifikasi
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Daftar pengajar aktif kami yang siap mendampingi belajar Anda.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white shadow-sm self-start sm:self-auto"
              style={{ backgroundColor: tema.primaryDark }}
            >
              Portal &amp; Jadwal Tutor →
            </Link>
          </div>

          {publicTutors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
              Daftar tutor akan tampil otomatis saat terhubung ke EduA Management.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {publicTutors.slice(0, 8).map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 hover:bg-white hover:shadow-md transition-all"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm mb-3"
                    style={{ backgroundColor: tema.primaryDark }}
                  >
                    {t.nama_lengkap
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 truncate">{t.nama_lengkap}</h3>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {t.cabang_nama || 'EduA Indonesia'} • {t.nip}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold capitalize">
                      {t.status_kepegawaian.replace('_', ' ')}
                    </span>
                    <span className="text-slate-500 font-medium">{t.total_mengajar} sesi</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Ulasan & Rating Siswa (Live dari EduA Management) */}
      <section id="ulasan" className="py-12 sm:py-16 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1"
                style={{ color: tema.primaryColor }}
              >
                ULASAN SISWA
              </p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Apa Kata Siswa EduA
              </h2>
            </div>
            {reviewStats.total > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-amber-200 shadow-xs self-start sm:self-auto">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span className="text-sm font-extrabold text-slate-900">
                  {reviewStats.average_rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">/ 5.0 · {reviewStats.total} Ulasan</span>
              </div>
            )}
          </div>

          {publicReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs sm:text-sm text-slate-500">
              Belum ada ulasan siswa yang dipublikasikan. Siswa aktif dapat memberikan bintang &amp; ulasan langsung dari Portal Siswa.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {publicReviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= rev.rating ? 'text-amber-500 fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">"{rev.komentar}"</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-extrabold text-slate-900">{rev.nama_siswa}</div>
                      {rev.jenjang_siswa && (
                        <div className="text-[11px] text-slate-500">{rev.jenjang_siswa}</div>
                      )}
                    </div>
                    {rev.nama_tutor && (
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                        Tutor: {rev.nama_tutor}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Galeri — Compact 2-col Mobile Grid */}
      <section id="galeri" className="py-12 sm:py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p
                className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1"
                style={{ color: tema.primaryColor }}
              >
                GALERI
              </p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Suasana Belajar EduA
              </h2>
            </div>

            {categories.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border ${
                      activeCategory === cat
                        ? 'text-white border-transparent'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                    style={
                      activeCategory === cat ? { backgroundColor: tema.primaryDark } : undefined
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredGallery.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-10 text-center">
              <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">Belum ada foto galeri.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedPhoto(item)}
                  className="group text-left bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={item.url_gambar}
                      alt={item.judul}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3.5">
                    <span
                      className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: tema.accentColor }}
                    >
                      {item.kategori}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {item.judul}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Compact CTA */}
      <section className="py-10 sm:py-14 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-3xl p-6 sm:p-11 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
            style={{
              background: `linear-gradient(120deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 78%, ${tema.accentColor} 140%)`,
            }}
          >
            <div>
              <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight mb-1.5">
                {cta.judul}
              </h2>
              <p className="text-white/85 text-xs sm:text-sm">{cta.subjudul}</p>
            </div>
            {renderLinkButton(
              cta.tombolLink || '/daftar',
              <>
                <span>{cta.tombolTeks || 'Daftar Sekarang'}</span>
                <ArrowRight className="w-4 h-4" />
              </>,
              'inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-md shrink-0',
              {
                backgroundColor: cta.tombolBg || '#ffffff',
                color: cta.tombolText || tema.primaryDark,
              }
            )}
          </div>
        </div>
      </section>

      {/* Compact Kontak */}
      <section id="kontak" className="py-12 sm:py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <p
                  className="text-[11px] font-bold tracking-[0.16em] uppercase mb-1"
                  style={{ color: tema.primaryColor }}
                >
                  KONTAK
                </p>
                <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Hubungi EduA Indonesia
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-xs sm:text-sm">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: tema.accentColor }} />
                  <span className="font-medium text-slate-700">{kontak.alamat}</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <Phone className="w-4 h-4 shrink-0" style={{ color: tema.primaryColor }} />
                  <span className="font-medium text-slate-700">{kontak.telepon}</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <Mail className="w-4 h-4 shrink-0" style={{ color: tema.primaryColor }} />
                  <span className="font-medium text-slate-700">{kontak.email}</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: tema.primaryColor }} />
                  <span className="font-medium text-slate-700">{kontak.jamOperasional}</span>
                </div>
              </div>

              {kontak.whatsapp && (
                <a
                  href={`https://wa.me/${kontak.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat WhatsApp</span>
                </a>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 edua-card-shadow border border-slate-100">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">
                  Kirim Pertanyaan
                </h3>

                {formFeedback && (
                  <div
                    className={`mb-4 p-3 rounded-xl text-xs sm:text-sm font-medium border ${
                      formFeedback.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {formFeedback.text}
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={form.nama}
                      onChange={(e) => setForm({ ...form, nama: e.target.value })}
                      placeholder="Nama lengkap *"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Email *"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={form.telepon}
                      onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                      placeholder="No. WhatsApp"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                    <input
                      type="text"
                      value={form.subjek}
                      onChange={(e) => setForm({ ...form, subjek: e.target.value })}
                      placeholder="Jenjang (SD/SMP/SMA/Umum)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={form.pesan}
                    onChange={(e) => setForm({ ...form, pesan: e.target.value })}
                    placeholder="Tulis pertanyaan singkat..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold edua-btn-primary disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Mengirim...' : 'Kirim Pesan'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Footer */}
      <footer className="bg-white border-t border-slate-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
              <p className="text-xs text-slate-500 mt-2 max-w-xs">{umum.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold">
              <Link to="/login" className="text-slate-700 hover:underline">
                Masuk Akun
              </Link>
              <Link
                to="/daftar"
                className="hover:underline"
                style={{ color: tema.accentColor }}
              >
                Daftar Siswa
              </Link>
              <div className="flex items-center gap-2">
                {kontak.instagram && (
                  <a
                    href={kontak.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                  </a>
                )}
                {kontak.facebook && (
                  <a
                    href={kontak.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-3.5 h-3.5" />
                  </a>
                )}
                {kontak.youtube && (
                  <a
                    href={kontak.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="YouTube"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </a>
                )}
                {kontak.linkedin && (
                  <a
                    href={kontak.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 text-center sm:text-left text-xs text-slate-400">
            {footer.copyright}
          </div>
        </div>
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 65%, ${tema.accentColor} 100%)`,
          }}
        />
      </footer>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative bg-slate-900">
                <img
                  src={selectedPhoto.url_gambar}
                  alt={selectedPhoto.judul}
                  className="w-full max-h-[70vh] object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 sm:p-5">
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: tema.accentColor }}
                >
                  {selectedPhoto.kategori}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                  {selectedPhoto.judul}
                </h3>
                {selectedPhoto.deskripsi && (
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">{selectedPhoto.deskripsi}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LandingPage;
