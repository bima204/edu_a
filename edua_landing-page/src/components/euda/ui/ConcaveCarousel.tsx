import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface ConcaveCarouselProps<T> {
  items: T[]
  renderItem: (item: T, index: number, isActive: boolean) => ReactNode
  keyExtractor: (item: T, index: number) => string | number
  className?: string
}

const CARD_WIDTH = 260 // px
const CARD_GAP = 35 // px gap between adjacent cards
const RADIUS = 820 // px curvature radius
const STEP_ANGLE = ((CARD_WIDTH + CARD_GAP) / RADIUS) * (180 / Math.PI) // ~20.6°
const AUTO_SPEED = 6.5 // degrees per second

const wrapDelta = (delta: number, total: number) => {
  const half = total / 2
  return ((((delta + half) % total) + total) % total) - half
}

export default function ConcaveCarousel<T>({
  items,
  renderItem,
  keyExtractor,
  className = '',
}: ConcaveCarouselProps<T>) {
  const count = items.length
  const totalAngle = count * STEP_ANGLE

  const [activeIndex, setActiveIndex] = useState(0)
  const [isDraggingUI, setIsDraggingUI] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const inViewRef = useRef(true)
  const rotationRef = useRef(0)
  const targetRef = useRef<number | null>(null)
  const velocityRef = useRef(0)
  const speedFactorRef = useRef(1)
  const hoveredRef = useRef(false)
  const draggingRef = useRef(false)
  const startXRef = useRef(0)
  const startRotRef = useRef(0)
  const lastDragXRef = useRef(0)
  const lastDragTimeRef = useRef(0)
  const draggedRef = useRef(false)
  const activeIdxRef = useRef(0)

  useEffect(() => {
    if (count === 0) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let raf = 0
    let last = performance.now()

    const renderFrame = (rot: number) => {
      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i]
        if (!el) continue

        const angle = wrapDelta(i * STEP_ANGLE - rot, totalAngle)
        const absAngle = Math.abs(angle)

        if (absAngle > 76) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }

        const rad = (angle * Math.PI) / 180
        const x = Math.sin(rad) * RADIUS
        const z = RADIUS - Math.cos(rad) * RADIUS
        const rotateY = -angle * 0.72
        const t = Math.min(1, absAngle / 76)
        const opacity = Math.max(0.18, 1 - t * t * 0.82)
        const scale = Math.max(0.87, 1 - absAngle / 340)

        el.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(Math.round(100 - absAngle))
        el.style.pointerEvents = 'auto'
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
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now

      if (inViewRef.current) {
        if (count > 1) {
          if (draggingRef.current) {
            targetRef.current = null
          } else if (targetRef.current !== null) {
            // Smooth eased transition to clicked/arrow target
            const diff = wrapDelta(targetRef.current - rotationRef.current, totalAngle)
            rotationRef.current += diff * (1 - Math.exp(-8.5 * dt))
            if (Math.abs(diff) < 0.08) {
              rotationRef.current = targetRef.current
              targetRef.current = null
            }
          } else {
            // Smoothly ramp auto-scroll speed on hover/leave
            const desiredFactor = hoveredRef.current || reducedMotion ? 0 : 1
            speedFactorRef.current += (desiredFactor - speedFactorRef.current) * (1 - Math.exp(-5 * dt))

            // Apply drag momentum with smooth friction decay
            if (Math.abs(velocityRef.current) > 0.15) {
              rotationRef.current += velocityRef.current * dt
              velocityRef.current *= Math.exp(-4.2 * dt)
            } else {
              velocityRef.current = 0
            }

            rotationRef.current += AUTO_SPEED * speedFactorRef.current * dt
          }

          // Keep rotation bounded inside [0, totalAngle)
          rotationRef.current = ((rotationRef.current % totalAngle) + totalAngle) % totalAngle

          const nextActive = ((Math.round(rotationRef.current / STEP_ANGLE) % count) + count) % count
          if (nextActive !== activeIdxRef.current) {
            activeIdxRef.current = nextActive
            setActiveIndex(nextActive)
          }
        }

        renderFrame(rotationRef.current)
      }
      raf = requestAnimationFrame(tick)
    }

    renderFrame(rotationRef.current)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [count, totalAngle])

  const stepBy = (dir: number) => {
    if (count <= 1) return
    const base = targetRef.current !== null ? targetRef.current : Math.round(rotationRef.current / STEP_ANGLE) * STEP_ANGLE
    velocityRef.current = 0
    targetRef.current = (((base + dir * STEP_ANGLE) % totalAngle) + totalAngle) % totalAngle
  }

  const goTo = (index: number) => {
    if (count <= 1) return
    velocityRef.current = 0
    targetRef.current = ((index * STEP_ANGLE) % totalAngle + totalAngle) % totalAngle
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return
    draggingRef.current = true
    draggedRef.current = false
    targetRef.current = null
    velocityRef.current = 0
    startXRef.current = e.clientX
    startRotRef.current = rotationRef.current
    lastDragXRef.current = e.clientX
    lastDragTimeRef.current = performance.now()
    setIsDraggingUI(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const now = performance.now()
    const dxTotal = e.clientX - startXRef.current
    if (Math.abs(dxTotal) > 6) draggedRef.current = true

    const dtMove = Math.max(0.008, (now - lastDragTimeRef.current) / 1000)
    const dxMove = e.clientX - lastDragXRef.current
    const instantVel = (-dxMove * 0.1) / dtMove
    // Low-pass filter velocity for silky-smooth throw momentum
    velocityRef.current = velocityRef.current * 0.65 + instantVel * 0.35

    lastDragXRef.current = e.clientX
    lastDragTimeRef.current = now

    let next = startRotRef.current - dxTotal * 0.1
    next = ((next % totalAngle) + totalAngle) % totalAngle
    rotationRef.current = next
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setIsDraggingUI(false)
    // Clamp max throw velocity
    velocityRef.current = Math.max(-140, Math.min(140, velocityRef.current))
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  if (count === 0) return null

  return (
    <div
      className={`relative w-full select-none ${className}`.trim()}
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
    >
      {/* Subtle side fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-[#f1f5fb] to-transparent max-[640px]:w-6"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-[#f1f5fb] to-transparent max-[640px]:w-6"
      />

      {/* 3D Concave Gallery Stage */}
      <div
        ref={containerRef}
        className={`relative mx-auto flex h-[390px] w-full items-center justify-center overflow-hidden max-[640px]:h-[340px] ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ perspective: '1150px' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex
            return (
              <div
                key={keyExtractor(item, idx)}
                ref={(el) => {
                  itemRefs.current[idx] = el
                }}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!draggedRef.current) goTo(idx)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    goTo(idx)
                  }
                }}
                className="absolute aspect-[4/5] w-[260px] max-[640px]:w-[220px]"
                style={{
                  transformOrigin: 'center center',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                }}
              >
                {renderItem(item, idx, isActive)}
              </div>
            )
          })}
        </div>
      </div>

      {/* Navigation controls */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Tutor sebelumnya"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-white text-ink shadow-soft transition-colors duration-200 hover:border-blue-border hover:bg-blue-soft hover:text-blue"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih tutor">
            {items.map((item, idx) => (
              <button
                key={keyExtractor(item, idx)}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Tampilkan tutor ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-6 bg-[#0f2167]' : 'w-2 bg-slate-300 hover:bg-blue/50'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Tutor berikutnya"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-white text-ink shadow-soft transition-colors duration-200 hover:border-blue-border hover:bg-blue-soft hover:text-blue"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
