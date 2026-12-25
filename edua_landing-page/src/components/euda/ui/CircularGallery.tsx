import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react'

export interface CircularGalleryItemProps {
  image: string
  text: string
  description?: string
  alt?: string
}

export interface CircularGalleryProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onClick'> {
  children?: ReactNode
  bend?: number
  textColor?: string
  borderRadius?: number
  font?: string
  scrollSpeed?: number
  scrollEase?: number
  itemSize?: number
  itemAspect?: number
  gap?: number
  wave?: number
  fadeEdges?: number
  shadow?: number
  grayscale?: boolean
  showTitles?: boolean
  snap?: boolean
  autoScroll?: number
  openOnClick?: boolean
  intro?: boolean
  onItemClick?: (item: CircularGalleryItemProps, index: number) => void
  onActiveChange?: (index: number) => void
  dpr?: number
  className?: string
  style?: CSSProperties
}

export function CircularGalleryItem(_props: CircularGalleryItemProps) {
  return null
}

const FALLBACK_IMAGE = '/images/hero-bimbel.jpg'

const wrapDelta = (delta: number, total: number) => {
  if (total <= 0) return 0
  const half = total / 2
  return ((((delta + half) % total) + total) % total) - half
}

export default function CircularGallery({
  children,
  bend = 2.2,
  textColor = '#ffffff',
  autoScroll = 0.35,
  openOnClick = true,
  onItemClick,
  onActiveChange,
  className = '',
  style,
}: CircularGalleryProps) {
  const nodes = Children.toArray(children).filter(isValidElement)
  const items: CircularGalleryItemProps[] = nodes.map(
    (node) => node.props as CircularGalleryItemProps,
  )
  const count = items.length

  const [active, setActive] = useState(0)
  const [opened, setOpened] = useState<CircularGalleryItemProps | null>(null)
  const [draggingUI, setDraggingUI] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const scrollRef = useRef(0)
  const inViewRef = useRef(true)
  const hoveredRef = useRef(false)
  const draggingRef = useRef(false)
  const draggedRef = useRef(false)
  const startXRef = useRef(0)
  const startScrollRef = useRef(0)
  const activeRef = useRef(0)

  const step = 1
  const total = Math.max(count, 1)

  useEffect(() => {
    if (count === 0) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let raf = 0
    let last = performance.now()

    const renderFrame = (pos: number) => {
      let bestIdx = 0
      let bestDist = Infinity

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i]
        if (!el) continue

        const d = wrapDelta(i - pos, total)
        const absD = Math.abs(d)

        if (absD < bestDist) {
          bestDist = absD
          bestIdx = i
        }

        const x = d * 215
        const y = (bend >= 0 ? 1 : -1) * Math.min(absD * absD * 9, 44)
        const rot = d * (bend >= 0 ? -5.5 : 5.5)
        const scale = Math.max(0.82, 1 - absD * 0.06)
        const opacity = Math.max(0, Math.min(1, 1.35 - absD * 0.35))

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.opacity = String(opacity)
        el.style.zIndex = String(Math.round(50 - absD * 10))
        el.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none'
      }

      if (bestIdx !== activeRef.current) {
        activeRef.current = bestIdx
        setActive(bestIdx)
        onActiveChange?.(bestIdx)
      }
    }

    let observer: IntersectionObserver | null = null
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = entry.isIntersecting
        },
        { threshold: 0.05 },
      )
      observer.observe(containerRef.current)
    }

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      if (inViewRef.current) {
        if (!draggingRef.current && !hoveredRef.current && !reduced && autoScroll > 0) {
          scrollRef.current += autoScroll * 0.38 * dt
        }
        renderFrame(scrollRef.current)
      }
      raf = requestAnimationFrame(tick)
    }

    renderFrame(scrollRef.current)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [count, total, bend, autoScroll, onActiveChange])

  if (!count) return null

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    draggedRef.current = false
    setDraggingUI(true)
    startXRef.current = e.clientX
    startScrollRef.current = scrollRef.current
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = e.clientX - startXRef.current
    if (Math.abs(dx) > 6) draggedRef.current = true
    scrollRef.current = startScrollRef.current - dx / 215
  }

  const handlePointerUp = () => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setDraggingUI(false)
    scrollRef.current = Math.round(scrollRef.current / step) * step
  }

  return (
    <>
      <div
        ref={containerRef}
        className={`relative h-full w-full select-none overflow-hidden ${
          draggingUI ? 'cursor-grabbing' : 'cursor-grab'
        } ${className}`}
        style={{
          color: textColor,
          maskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          ...style,
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Galeri suasana belajar"
        onMouseEnter={() => {
          hoveredRef.current = true
        }}
        onMouseLeave={() => {
          hoveredRef.current = false
          handlePointerUp()
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="relative h-full w-full">
          {items.map((item, idx) => (
            <button
              key={`${item.image}-${idx}`}
              ref={(el) => {
                itemRefs.current[idx] = el
              }}
              type="button"
              onClick={() => {
                if (draggedRef.current) return
                onItemClick?.(item, idx)
                if (openOnClick) setOpened(item)
              }}
              className="group absolute left-1/2 top-[46%] flex w-[188px] flex-col items-center border-0 bg-transparent p-0 text-center focus:outline-none max-[640px]:w-[155px]"
              aria-label={item.text || item.alt || `Foto ${idx + 1}`}
            >
              <div className="aspect-[4/5] w-full overflow-hidden rounded-[20px] border border-white/35 bg-[#0f2167] shadow-[0_22px_44px_-18px_rgba(4,12,40,0.65)] transition-transform duration-300 group-hover:scale-[1.03]">
                <img
                  src={item.image || FALLBACK_IMAGE}
                  alt={item.alt || item.text || ''}
                  loading="eager"
                  draggable={false}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
                      e.currentTarget.src = FALLBACK_IMAGE
                    }
                  }}
                  className="size-full object-cover object-top"
                />
              </div>
              {item.text && (
                <span
                  className={`mt-2.5 max-w-full truncate text-[12.5px] font-bold tracking-[-0.01em] transition-opacity ${
                    idx === active ? 'text-white opacity-100' : 'text-white/80 opacity-85'
                  }`}
                  style={{ textShadow: '0 2px 10px rgba(9,28,80,0.65)' }}
                >
                  {item.text}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {opened && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[rgba(8,20,46,0.78)] p-5 backdrop-blur-md"
          onClick={() => setOpened(null)}
        >
          <div
            className="relative w-full max-w-[680px] overflow-hidden rounded-[24px] bg-white text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpened(null)}
              className="absolute right-3.5 top-3.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-white/95 text-ink shadow-md hover:bg-ink hover:text-white"
              aria-label="Tutup foto"
            >
              ✕
            </button>
            <img
              src={opened.image || FALLBACK_IMAGE}
              alt={opened.alt || opened.text || ''}
              className="max-h-[60vh] w-full object-cover object-top"
            />
            <div className="p-5">
              <h3 className="text-[18px] font-bold tracking-[-0.02em] text-ink">
                {opened.text}
              </h3>
              {opened.description && (
                <p className="mt-1.5 text-[13px] leading-[1.6] text-ink-muted">
                  {opened.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
