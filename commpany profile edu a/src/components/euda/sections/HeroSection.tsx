import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useSite } from '@/services/siteContext'
import { waLink } from '@/utils/links'
import CircularGallery, { CircularGalleryItem } from '../ui/CircularGallery'
import Icon from '../ui/Icon'

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const { data } = useSite()
  const { hero, kontak, tombol, statistik, umum } = data.settings
  const [name, setName] = useState('')

  const waNumber = kontak.whatsapp || '6281234567890'

  const handleConsult = (event: React.FormEvent) => {
    event.preventDefault()
    const intro = name.trim()
      ? `Halo ${umum.namaBrand || 'EduA Indonesia'}, saya ${name.trim()}.`
      : `Halo ${umum.namaBrand || 'EduA Indonesia'}.`
    const message = `${intro} Saya ingin berkonsultasi tentang program belajar. Boleh dibantu informasi jenjang, jadwal, dan biayanya?`

    window.open(waLink(waNumber, message), '_blank', 'noopener,noreferrer')
  }

  const gallerySlides =
    data.galeri && data.galeri.length > 0
      ? data.galeri.slice(0, 6).map((g) => ({
          image: g.url_gambar || hero.gambarHeroUrl || '/images/hero-bimbel.jpg',
          text: g.judul || 'Suasana Belajar',
          description: g.deskripsi || 'Momen pembelajaran bersama tutor EduA Indonesia.',
          alt: g.judul || 'Kegiatan belajar EduA Indonesia',
        }))
      : [
          {
            image: hero.gambarHeroUrl || '/images/hero-bimbel.jpg',
            text: 'Privat SMA',
            description:
              'Sesi 1-on-1 bersama tutor ramah untuk pendalaman materi sekolah dan persiapan ujian.',
            alt: 'Tutor EduA Indonesia membimbing siswa berseragam SMA',
          },
          {
            image: '/images/program-sd-smp.jpg',
            text: 'Kelas SD & SMP',
            description:
              'Pendampingan PR dan penguatan konsep dengan metode bermain sambil belajar yang menyenangkan.',
            alt: 'Tutor EduA Indonesia membimbing siswa berseragam SD dan SMP',
          },
          {
            image: '/images/program-sma-utbk.jpg',
            text: 'Persiapan UTBK',
            description:
              'Pembahasan soal, tryout berwaktu, dan strategi lolos PTN impian bersama tutor berpengalaman.',
            alt: 'Tutor EduA Indonesia mengajar siswa SMA di depan papan tulis',
          },
          {
            image: '/images/program-mahasiswa-umum.jpg',
            text: 'Mahasiswa & Umum',
            description:
              'Mentoring mata kuliah, bahasa, dan keterampilan kerja dengan jadwal yang fleksibel.',
            alt: 'Tutor EduA Indonesia berdiskusi dengan mahasiswa dan pegawai',
          },
        ]

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      const q = gsap.utils.selector(heroRef)

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
      })

      timeline
        .from(q('[data-hero-line]'), {
          autoAlpha: 0,
          y: 28,
          duration: 0.7,
          stagger: 0.09,
        })
        .from(
          q('[data-hero="description"]'),
          { autoAlpha: 0, y: 16, duration: 0.55 },
          '-=0.4',
        )
        .from(
          q('[data-hero="form"]'),
          { autoAlpha: 0, y: 16, duration: 0.55 },
          '-=0.35',
        )
        .from(
          q('[data-hero="note"]'),
          { autoAlpha: 0, y: 10, duration: 0.4 },
          '-=0.35',
        )
        .from(
          q('[data-hero="gallery"]'),
          { autoAlpha: 0, y: 24, duration: 0.75 },
          '-=0.4',
        )

      gsap.to(q('[data-hero-shape]'), {
        y: 12,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.8,
      })

      gsap.to(q('[data-hero-glow]'), {
        yPercent: 25,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    },
    { scope: heroRef },
  )

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-hero pb-[clamp(44px,5.4vw,68px)] text-white max-[640px]:pb-10"
      id="beranda"
      aria-labelledby="hero-title"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:132px_132px] [mask-image:linear-gradient(180deg,#000_10%,rgba(0,0,0,0.4)_60%,transparent_95%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[50px] h-[460px] w-[min(880px,90%)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(17,54,130,0.3),transparent_68%)] blur-[6px]"
      />
      <span
        data-hero-shape
        aria-hidden="true"
        className="pointer-events-none absolute -left-[110px] bottom-[40px] z-0 h-[320px] w-[260px] rotate-[16deg] rounded-[38px] border border-white/20 bg-[linear-gradient(150deg,rgba(255,255,255,0.2),rgba(255,255,255,0.02))]"
      />
      <span
        data-hero-shape
        aria-hidden="true"
        className="pointer-events-none absolute -right-[120px] bottom-[0px] z-0 h-[320px] w-[260px] rotate-[-16deg] rounded-[38px] border border-white/20 bg-[linear-gradient(150deg,rgba(255,255,255,0.2),rgba(255,255,255,0.02))]"
      />
      <span
        data-hero-glow
        aria-hidden="true"
        className="pointer-events-none absolute -right-[60px] -top-[120px] size-[380px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.4),transparent_66%)]"
      />
      {/* Aksen Tema Astronot & Bintang */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-55"
        viewBox="0 0 1440 800"
        fill="none"
      >
        <circle cx="160" cy="140" r="2" fill="#ffffff" />
        <circle cx="280" cy="240" r="1.5" fill="#ffd66b" />
        <circle cx="1220" cy="160" r="2.2" fill="#ffffff" />
        <circle cx="1310" cy="290" r="1.5" fill="#ffd66b" />
        <circle cx="110" cy="460" r="1.5" fill="#ffffff" />
        <circle cx="1340" cy="490" r="2" fill="#ffffff" />
        <circle cx="720" cy="60" r="1.5" fill="#ffd66b" />
        <ellipse
          cx="1240"
          cy="190"
          rx="90"
          ry="28"
          transform="rotate(-18 1240 190)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          strokeDasharray="4 5"
        />
      </svg>

      <div className="relative z-[2] mx-auto w-[min(1080px,calc(100%_-_48px))] pt-[calc(84px_+_clamp(22px,3.2vw,38px))] max-[1080px]:pt-[calc(78px_+_clamp(22px,3.2vw,38px))] max-[640px]:w-[calc(100%_-_32px)] max-[640px]:pt-[calc(74px_+_20px)]">
        <div className="mx-auto max-w-[900px] text-center">
          {hero.eyebrow && (
            <p
              data-hero-line
              className="inline-flex items-center gap-2 rounded-pill border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.04em] text-white/95 backdrop-blur-md"
            >
              <span className="size-1.5 rounded-full bg-[#e31e24]" aria-hidden="true" />
              {hero.eyebrow}
            </p>
          )}

          <h1
            className="mx-auto mt-4 max-w-[920px] text-[clamp(34px,4.4vw,54px)] font-bold leading-[1.08] tracking-[-0.045em] text-balance text-white [text-shadow:0_10px_38px_rgba(16,48,120,0.2)] max-[640px]:mt-3 max-[640px]:text-[clamp(30px,8.6vw,40px)] max-[640px]:leading-[1.12]"
            id="hero-title"
          >
            <span data-hero-line className="block">
              {hero.judul || 'Belajar Lebih Cepat dan Percaya Diri,'}
            </span>
            <span data-hero-line>bersama </span>
            <span
              data-hero-line
              className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-pill border border-white/35 bg-white/15 py-1 pl-1.5 pr-4 align-middle text-[0.8em] tracking-[-0.03em] backdrop-blur-[12px] max-[640px]:gap-2 max-[640px]:py-1 max-[640px]:pl-1 max-[640px]:pr-3 max-[640px]:text-[0.72em]"
            >
              <span className="grid size-10 flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#e31e24,#b91c1c)] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28),0_8px_18px_-8px_rgba(185,28,28,0.7)] max-[640px]:size-8">
                <Icon name="graduationCap" size={18} strokeWidth={2.2} />
              </span>
              {umum.namaBrand || 'EduA Indonesia'}
            </span>
          </h1>

          <p
            data-hero="description"
            className="mx-auto mt-4 max-w-[580px] text-[14px] leading-[1.7] text-white/90 [text-shadow:0_6px_22px_rgba(16,48,120,0.16)] max-[640px]:mt-3 max-[640px]:text-[13px]"
          >
            {hero.subjudul ||
              'Bimbingan belajar tatap muka dan online untuk siswa SD, SMP, SMA, mahasiswa, hingga karyawan & umum. Dibimbing tutor ramah dengan jadwal fleksibel.'}
          </p>

          <form
            data-hero="form"
            className="mx-auto mt-5 flex w-[min(520px,100%)] items-center gap-1.5 rounded-pill border border-white/70 bg-white/30 p-1.5 shadow-[0_18px_38px_-22px_rgba(10,40,105,0.55)] backdrop-blur-[14px] max-[640px]:mt-4 max-[640px]:p-1"
            onSubmit={handleConsult}
          >
            <label className="sr-only" htmlFor="hero-name">
              Nama kamu
            </label>
            <input
              className="w-full min-w-0 flex-1 border-0 bg-transparent px-3.5 text-[13px] text-white outline-none placeholder:text-white/75 max-[640px]:px-3 max-[640px]:text-[12.5px]"
              id="hero-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nama kamu (opsional)"
              autoComplete="name"
            />
            <button
              type="submit"
              className="inline-flex flex-none cursor-pointer items-center gap-2 rounded-pill border-none bg-[linear-gradient(135deg,#e31e24,#b91c1c)] py-2.5 pl-2.5 pr-4 text-[12.5px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(227,30,36,0.85)] transition-[filter,transform] duration-200 hover:-translate-y-px hover:brightness-110 max-[640px]:py-2 max-[640px]:pl-2 max-[640px]:pr-3.5 max-[640px]:text-[11.5px] max-[400px]:gap-1.5 max-[400px]:px-3"
            >
              <span className="grid size-5 place-items-center rounded-full bg-white/20 max-[400px]:hidden">
                <Icon name="play" size={11} fill="currentColor" />
              </span>
              Konsultasi Gratis
            </button>
          </form>

          <div
            data-hero="note"
            className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] font-medium text-white/90 max-[640px]:text-[10.5px]"
          >
            {hero.badgeList && hero.badgeList.length > 0 ? (
              hero.badgeList.map((badge, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <Icon name="check" size={12} className="text-[#ffd66b]" />
                  {badge}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="shield" size={13} />
                Respon cepat via WhatsApp · Jadwal fleksibel
              </span>
            )}

            {tombol.ctaUtamaTampil !== false && (
              <Link
                to={tombol.ctaUtamaLink || '/daftar'}
                className="inline-flex items-center gap-1 rounded-pill border border-white/40 bg-white/15 px-3 py-1 font-bold text-white transition-colors hover:bg-white/25"
              >
                {tombol.ctaUtamaTeks || 'Daftar Siswa Baru'}
                <Icon name="arrowUpRight" size={12} />
              </Link>
            )}

            {tombol.ctaSekunderTampil && tombol.ctaSekunderTeks && (
              <a
                href={tombol.ctaSekunderLink || '#program'}
                className="inline-flex items-center gap-1 rounded-pill border border-white/25 px-3 py-1 font-semibold text-white/90 transition-colors hover:bg-white/10"
              >
                {tombol.ctaSekunderTeks}
              </a>
            )}
          </div>
        </div>

        <div data-hero="gallery" className="relative mt-[clamp(26px,3.4vw,44px)] w-full">
          <div className="h-[clamp(230px,30vw,380px)] w-full">
            <CircularGallery
              bend={2.2}
              borderRadius={0.06}
              gap={0.26}
              itemAspect={0.8}
              itemSize={1}
              fadeEdges={0.2}
              shadow={0.3}
              autoScroll={0.35}
              snap
              openOnClick
              intro
            >
              {gallerySlides.map((slide, i) => (
                <CircularGalleryItem
                  key={i}
                  image={slide.image}
                  text={slide.text}
                  description={slide.description}
                  alt={slide.alt}
                />
              ))}
            </CircularGallery>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-1">
            <h2 className="text-[12px] font-semibold tracking-[-0.01em] text-white/90 max-[640px]:text-[11px]">
              Suasana belajar di {umum.namaBrand || 'EduA Indonesia'}
            </h2>
            <p className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-white/75 max-[640px]:text-[10px]">
              <Icon name="arrowRight" size={12} />
              Geser atau klik foto untuk memperbesar
            </p>
          </div>

          <ul
            data-hero="stats"
            className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[10.5px] font-semibold text-white/80 max-[640px]:mt-3 max-[640px]:gap-x-3.5 max-[640px]:text-[10px]"
          >
            <li className="inline-flex items-center gap-1.5">
              <Icon name="star" size={12} className="text-[#ffd66b]" />
              4.9/5 rating siswa
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="users" size={12} />
              {statistik?.items?.[1]?.angka || '180+'} {statistik?.items?.[1]?.label || 'Tutor Aktif'}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="barChart" size={12} />
              {statistik?.items?.[2]?.angka || '95%'} {statistik?.items?.[2]?.label || 'Siswa Naik Nilai'}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="mapPin" size={12} />
              {statistik?.items?.[3]?.angka || '45+'} {statistik?.items?.[3]?.label || 'Area & Cabang'}
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
