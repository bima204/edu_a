import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '@/services/siteContext'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import GridDecor from '../ui/GridDecor'
import HangingPhoto from '../ui/HangingPhoto'
import Icon from '../ui/Icon'

interface GalleryPhoto {
  image: string
  title: string
  category: string
  description: string
}

function GalleryLightbox({ photo, onClose }: { photo: GalleryPhoto; onClose: () => void }) {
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

  // oxlint-disable-next-line react/refs
  const closeWithAnimation = contextSafe(() => {
    if (prefersReducedMotion() || !modalRef.current || !panelRef.current) {
      onClose()
      return
    }

    gsap
      .timeline({ onComplete: onClose })
      .to(
        panelRef.current,
        { autoAlpha: 0, y: 16, scale: 0.97, duration: 0.2, ease: 'power2.in' },
        0,
      )
      .to(
        modalRef.current,
        { autoAlpha: 0, duration: 0.2, ease: 'power2.in' },
        0,
      )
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
          <h3
            className="mt-1 text-[19px] font-semibold tracking-[-0.025em]"
            id="gallery-modal-title"
          >
            {photo.title}
          </h3>
          <p className="mt-[6px] text-[13px] leading-[1.65] text-ink-muted">
            {photo.description}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function GallerySection() {
  const { data } = useSite()
  const { galeri: galeriCopy } = data.settings
  const items = data.galeri || []
  const semuaLabel = galeriCopy.semuaLabel
  const [activeCategory, setActiveCategory] = useState(semuaLabel)
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null)

  const categories = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => String(item.kategori || '').trim()).filter(Boolean)),
      ),
    [items],
  )

  const effectiveCategory = categories.includes(activeCategory)
    ? activeCategory
    : semuaLabel

  const closeLightbox = useCallback(() => setSelectedPhoto(null), [])

  const infoText = (galeriCopy.infoLabel || '').replace('{count}', String(items.length))

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-white py-[clamp(60px,6.6vw,88px)]"
      id="galeri"
      aria-labelledby="gallery-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-blue" />
            {galeriCopy.eyebrow}
          </p>

          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1 max-[560px]:flex-nowrap max-[560px]:gap-x-2.5"
            role="group"
            aria-label="Filter galeri"
          >
            <button
              type="button"
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[9px] font-extrabold uppercase tracking-[0.16em] transition-colors duration-200 max-[560px]:text-[8.5px] max-[560px]:tracking-[0.1em] ${effectiveCategory === semuaLabel ? 'text-ink' : 'text-ink-muted/60 hover:text-blue'
                }`}
              aria-pressed={effectiveCategory === semuaLabel}
              onClick={() => setActiveCategory(semuaLabel)}
            >
              <span
                aria-hidden="true"
                className={`size-1 rounded-full transition-colors duration-200 ${effectiveCategory === semuaLabel ? 'bg-blue' : 'bg-transparent'
                  }`}
              />
              {semuaLabel}
            </button>
            {categories.map((category) => (
              <span key={category} className="inline-flex items-center gap-3 max-[560px]:gap-2.5">
                <span aria-hidden="true" className="size-[3px] rounded-full bg-ink-muted/30 max-[560px]:hidden" />
                <button
                  type="button"
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[9px] font-extrabold uppercase tracking-[0.16em] transition-colors duration-200 max-[560px]:text-[8.5px] max-[560px]:tracking-[0.1em] ${effectiveCategory === category ? 'text-ink' : 'text-ink-muted/60 hover:text-blue'
                    }`}
                  aria-pressed={effectiveCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1 rounded-full transition-colors duration-200 ${effectiveCategory === category ? 'bg-blue' : 'bg-transparent'
                      }`}
                  />
                  {category}
                </button>
              </span>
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
            {galeriCopy.judulBaris1}
            <br />
            <span className="text-blue/40">{galeriCopy.judulBaris2}</span>
          </h2>

          <div className="max-w-[290px] shrink-0 pb-1 max-[860px]:max-w-[420px]">
            <p className="text-[12px] leading-[1.7] text-ink-muted">
              {galeriCopy.deskripsi}
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-green" />
              {infoText}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center text-[13px] text-ink-muted">
            {galeriCopy.kosongTeks}
          </p>
        ) : (
          <div data-reveal className="relative mt-[58px] max-[960px]:mt-8">
            <svg
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[60px] w-full max-[960px]:hidden"
              viewBox="0 0 1120 60"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M0 26C280 46 840 46 1120 26"
                stroke="#dfe3ee"
                strokeWidth="1.4"
              />
            </svg>

            <ul className="relative m-0 flex list-none items-start gap-4 p-0 max-[960px]:grid max-[960px]:grid-cols-2 max-[960px]:gap-4 max-[560px]:gap-3">
              {items.map((item, idx) => {
                const photo: GalleryPhoto = {
                  image: item.url_gambar,
                  title: item.judul,
                  category: item.kategori,
                  description: item.deskripsi || '',
                }
                const isVisible =
                  effectiveCategory === semuaLabel || effectiveCategory === item.kategori
                const strapValues = [0.25, 0.45, 0.2, 0.5]
                const breezeValues = [0.3, 0.4, 0.35, 0.32]
                return (
                  <li
                    key={item.id}
                    className={`w-[calc((100%_-_48px)/4)] shrink-0 max-[960px]:mt-0 max-[960px]:w-auto ${
                      isVisible ? 'mt-[18px] block' : 'hidden'
                    }`}
                  >
                    <HangingPhoto
                      image={photo.image}
                      title={photo.title}
                      category={photo.category}
                      numberLabel={`#${String(idx + 1).padStart(2, '0')}`}
                      strapLength={strapValues[idx % strapValues.length]}
                      breeze={breezeValues[idx % breezeValues.length]}
                      onSelect={() => setSelectedPhoto(photo)}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div
          data-reveal
          className="mt-8 flex flex-wrap items-center justify-between gap-3 text-[8px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/60 max-[560px]:mt-6"
        >
          <p>{galeriCopy.footerKiri}</p>
          <p>{galeriCopy.footerKanan}</p>
        </div>
      </div>

      {selectedPhoto ? (
        <GalleryLightbox photo={selectedPhoto} onClose={closeLightbox} />
      ) : null}
    </section>
  )
}
