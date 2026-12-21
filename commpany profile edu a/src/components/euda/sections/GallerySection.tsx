import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useSite } from '@/services/siteContext'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'

interface PhotoItem {
  id: string | number
  title: string
  category: string
  description: string
  image: string
}

const DEFAULT_PHOTOS: PhotoItem[] = [
  {
    id: 'p1',
    title: 'Bimbingan Privat SMA',
    category: 'SMA & UTBK',
    description: 'Sesi belajar 1-on-1 bersama tutor ramah untuk pendalaman materi sekolah dan persiapan ujian.',
    image: '/images/hero-bimbel.jpg',
  },
  {
    id: 'p2',
    title: 'Kelas SD & SMP',
    category: 'SD & SMP',
    description: 'Pendampingan PR dan penguatan konsep dasar dengan metode yang menyenangkan.',
    image: '/images/program-sd-smp.jpg',
  },
  {
    id: 'p3',
    title: 'Persiapan UTBK/SNBT',
    category: 'SMA & UTBK',
    description: 'Pembahasan soal intensif dan strategi lolos PTN impian bersama tutor berpengalaman.',
    image: '/images/program-sma-utbk.jpg',
  },
  {
    id: 'p4',
    title: 'Mentoring Mahasiswa & Umum',
    category: 'Mahasiswa & Umum',
    description: 'Diskusi mata kuliah, bahasa Inggris/TOEFL, dan keterampilan kerja dengan jadwal fleksibel.',
    image: '/images/program-mahasiswa-umum.jpg',
  },
]

function GalleryLightbox({ photo, onClose }: { photo: PhotoItem; onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return

      gsap.from(modalRef.current, {
        autoAlpha: 0,
        duration: 0.25,
        ease: 'power2.out',
      })
      gsap.from(panelRef.current, {
        autoAlpha: 0,
        y: 24,
        scale: 0.96,
        duration: 0.35,
        ease: 'power3.out',
      })
    },
    { scope: modalRef },
  )

  const closeWithAnimation = contextSafe(() => {
    if (prefersReducedMotion() || !modalRef.current || !panelRef.current) {
      onClose()
      return
    }

    gsap
      .timeline({ onComplete: onClose })
      .to(panelRef.current, { autoAlpha: 0, y: 16, scale: 0.97, duration: 0.2, ease: 'power2.in' }, 0)
      .to(modalRef.current, { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0)
  })

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeWithAnimation()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [closeWithAnimation])

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-[rgba(8,20,46,0.72)] p-5 backdrop-blur-[8px]"
      onClick={closeWithAnimation}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-[820px] overflow-hidden rounded-[22px] bg-white shadow-[0_50px_100px_-30px_rgba(2,6,23,0.65)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="absolute right-[14px] top-[14px] z-[2] grid size-[38px] cursor-pointer place-items-center rounded-full border-none bg-white/[0.94] text-ink shadow-[0_8px_20px_rgba(15,23,42,0.28)] transition-colors duration-200 hover:bg-ink hover:text-white"
          aria-label="Tutup foto"
          onClick={closeWithAnimation}
        >
          <Icon name="close" size={19} />
        </button>

        <img
          className="max-h-[62vh] w-full bg-surface-strong object-cover object-top"
          src={photo.image}
          alt={photo.title}
        />

        <div className="px-6 pb-6 pt-5 max-[560px]:px-[18px] max-[560px]:pb-5 max-[560px]:pt-4">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted">
            {photo.category}
          </span>
          <h3 className="mt-1 text-[19px] font-semibold tracking-[-0.025em]" id="gallery-modal-title">
            {photo.title}
          </h3>
          <p className="mt-[6px] text-[13px] leading-[1.65] text-ink-muted">{photo.description}</p>
        </div>
      </div>
    </div>
  )
}

export default function GallerySection() {
  const { data } = useSite()
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null)

  const cmsPhotos: PhotoItem[] =
    data.galeri && data.galeri.length > 0
      ? data.galeri.map((g, i) => ({
          id: g.id || i,
          title: g.judul || 'Suasana Belajar EduA',
          category: g.kategori || 'Kegiatan',
          description: g.deskripsi || 'Momen pembelajaran bersama tutor EduA Indonesia.',
          image: g.url_gambar || '/images/hero-bimbel.jpg',
        }))
      : DEFAULT_PHOTOS

  const categories = ['Semua', ...Array.from(new Set(cmsPhotos.map((p) => p.category)))]
  const visiblePhotos =
    activeCategory === 'Semua' ? cmsPhotos : cmsPhotos.filter((p) => p.category === activeCategory)

  const closeLightbox = useCallback(() => setSelectedPhoto(null), [])

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[#f3f4f8] py-[clamp(60px,6.6vw,88px)]"
      id="galeri"
      aria-labelledby="gallery-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-blue" />
            Galeri · Suasana Belajar
          </p>

          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 max-[560px]:gap-x-2.5"
            role="group"
            aria-label="Filter galeri"
          >
            {categories.map((cat, idx) => (
              <div key={cat} className="inline-flex items-center gap-3">
                {idx > 0 && (
                  <span aria-hidden="true" className="size-[3px] rounded-full bg-ink-muted/30 max-[560px]:hidden" />
                )}
                <button
                  type="button"
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[9px] font-extrabold uppercase tracking-[0.16em] transition-colors duration-200 max-[560px]:text-[8.5px] max-[560px]:tracking-[0.1em] ${
                    activeCategory === cat ? 'text-ink' : 'text-ink-muted/60 hover:text-blue'
                  }`}
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1 rounded-full transition-colors duration-200 ${
                      activeCategory === cat ? 'bg-blue' : 'bg-transparent'
                    }`}
                  />
                  {cat}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div
          data-reveal
          className="mt-5 flex items-end justify-between gap-8 max-[860px]:mt-4 max-[860px]:flex-col max-[860px]:items-start max-[860px]:gap-3"
        >
          <h2
            className="text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.045em] text-ink"
            id="gallery-title"
          >
            Suasana belajar
            <br />
            <span className="text-blue/40">di EduA.</span>
          </h2>

          <div className="max-w-[290px] shrink-0 pb-1 max-[860px]:max-w-[420px]">
            <p className="text-[12px] leading-[1.7] text-ink-muted">
              Momen nyata dari kelas privat, kelompok kecil, dan sesi online — tempat siswa berlatih tanpa takut salah.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-green" />
              {String(visiblePhotos.length).padStart(2, '0')} foto · satu kelas
            </p>
          </div>
        </div>

        <div data-reveal className="relative mt-[58px] max-[960px]:mt-8">
          <svg
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[60px] w-full max-[960px]:hidden"
            viewBox="0 0 1120 60"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 26C280 46 840 46 1120 26" stroke="#dfe3ee" strokeWidth="1.4" />
          </svg>

          <ul className="relative m-0 grid list-none grid-cols-4 items-start gap-4 p-0 max-[960px]:grid-cols-2 max-[560px]:gap-3">
            {visiblePhotos.slice(0, 8).map((photo, index) => {
              const offsetClass =
                index % 4 === 0 || index % 4 === 3 ? 'mt-[33px] max-[960px]:mt-0' : 'mt-[41px] max-[960px]:mt-0'
              return (
                <li key={photo.id} className={offsetClass}>
                  <div className="flex flex-col items-center">
                    <span aria-hidden="true" className="flex flex-col items-center max-[960px]:hidden">
                      <span className="size-[7px] rounded-full border border-[#d9ddea] bg-white" />
                      <span className="h-[56px] w-px bg-[#dfe3ee]" />
                      <span className="relative h-[13px] w-[22px] rounded-[4px] border border-[#d3d9e8] bg-[#f2f5fa] shadow-[inset_0_1px_0_#fff]">
                        <span className="absolute left-1/2 top-1/2 size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d3d9e8] bg-white" />
                      </span>
                    </span>

                    <button
                      type="button"
                      className="group w-full cursor-pointer rounded-[16px] border border-[#e9ecf5] bg-white p-[9px] text-left shadow-[0_22px_44px_-30px_rgba(17,32,74,0.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-32px_rgba(17,32,74,0.5)]"
                      onClick={() => setSelectedPhoto(photo)}
                      aria-label={`Lihat foto: ${photo.title}`}
                    >
                      <span className="flex items-center justify-between px-[3px] pb-[9px] pt-[2px] text-[8px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/80">
                        <span>{photo.category}</span>
                        <span>#{String(index + 1).padStart(2, '0')}</span>
                      </span>
                      <div className="overflow-hidden rounded-[10px] bg-surface">
                        <img
                          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          src={photo.image}
                          alt={photo.title}
                          loading="lazy"
                        />
                      </div>
                      <span className="mt-[10px] block truncate px-[3px] text-[13px] font-bold tracking-[-0.02em] text-ink">
                        {photo.title}
                      </span>
                      <span className="mt-[2px] line-clamp-2 block px-[3px] pb-[4px] text-[11px] leading-[1.5] text-ink-muted">
                        {photo.description}
                      </span>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {selectedPhoto && <GalleryLightbox photo={selectedPhoto} onClose={closeLightbox} />}
    </section>
  )
}
