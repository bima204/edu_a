import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useSite } from '@/services/siteContext'
import { waLink } from '@/utils/links'
import Icon from '../ui/Icon'

export default function ProgramSection() {
  const { data } = useSite()
  const { program, kontak } = data.settings
  const programs = program.items || []
  const waNumber = kontak.whatsapp
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState(1)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const instanceId = useId().replace(/:/g, '')

  const safeIndex = programs.length > 0 && activeIndex < programs.length ? activeIndex : 0
  const current = programs[safeIndex]
  const panelId = `${instanceId}-program-panel`

  const selectTab = (
    index: number,
    { moveFocus = false, direction }: { moveFocus?: boolean; direction?: number } = {},
  ) => {
    if (programs.length === 0) return
    const nextIndex = (index + programs.length) % programs.length
    const nextDirection = direction ?? (nextIndex > safeIndex ? 1 : -1)

    setSlideDirection(nextDirection)
    setActiveIndex(nextIndex)

    if (moveFocus) {
      requestAnimationFrame(() => tabRefs.current[nextIndex]?.focus())
    }
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (programs.length === 0) return
    let nextIndex = index
    let direction = 1

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % programs.length
        break
      case 'ArrowLeft':
        nextIndex = (index - 1 + programs.length) % programs.length
        direction = -1
        break
      case 'Home':
        nextIndex = 0
        direction = -1
        break
      case 'End':
        nextIndex = programs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    selectTab(nextIndex, { moveFocus: true, direction })
  }

  return (
    <section
      className="relative scroll-mt-[100px] overflow-hidden bg-white py-[clamp(64px,7vw,96px)] max-[1080px]:scroll-mt-[92px]"
      id="program"
      aria-labelledby={`${instanceId}-program-title`}
    >
      <div className="mx-auto w-[min(1140px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_32px)]">
        <div className="mx-auto max-w-[680px] text-center">
          <h2
            id={`${instanceId}-program-title`}
            className="mt-4 text-[clamp(1.875rem,3.9vw,2.875rem)] font-bold leading-[1.12] tracking-[-0.035em] text-balance text-ink"
          >
            {program.judul}{' '}
            <span className="block text-blue">
              {program.judulAksen}
            </span>
          </h2>

          {programs.length > 0 && (
            <div
              role="tablist"
              aria-label="Pilih jenjang program belajar"
              className="mt-7 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-pill border border-border bg-surface p-1.5"
            >
              {programs.map((item, index) => {
                const isActive = index === safeIndex
                return (
                  <button
                    key={item.id || index}
                    ref={(el) => {
                      tabRefs.current[index] = el
                    }}
                    id={`${instanceId}-tab-${item.id || index}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={panelId}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectTab(index)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`cursor-pointer rounded-pill px-4 py-2 text-[0.8125rem] font-bold transition-[background-color,color,box-shadow] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/35 ${isActive
                      ? 'bg-[linear-gradient(150deg,#2f6bff,#142d88)] text-white shadow-[0_12px_24px_-14px_rgba(20,45,136,0.65)]'
                      : 'text-primary-dark hover:text-blue'
                      }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {current && (
          <div
            key={current.id || safeIndex}
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${instanceId}-tab-${current.id || safeIndex}`}
            style={{ '--program-slide-x': `${slideDirection * 40}px` } as CSSProperties}
            className="animate-program-slide mt-10"
          >
            <div className="grid grid-cols-4 gap-4 max-[980px]:grid-cols-2 max-[560px]:grid-cols-1">
              {(current.cards || []).map((card, idx) => (
                <article
                  key={`${card.judul}-${idx}`}
                  className="flex min-h-[290px] flex-col rounded-[20px] border border-border bg-white p-6 text-ink shadow-soft"
                >
                  <span className="inline-flex w-fit items-center rounded-pill border border-blue-border bg-blue-soft px-2.5 py-0.5 text-[11px] font-bold text-blue-dark">
                    {card.badge}
                  </span>

                  <h3 className="mt-4 text-[1.1875rem] font-bold leading-[1.3] tracking-[-0.02em] text-ink">
                    {card.judul}
                  </h3>

                  <p className="mt-2.5 text-[0.875rem] leading-[1.6] text-ink-soft">
                    {card.deskripsi}
                  </p>

                  <div className="mt-auto flex items-start gap-2 pt-8 text-[11.5px] leading-[1.45] text-ink-muted">
                    <Icon
                      name={card.footerIcon}
                      size={14}
                      className="mt-0.5 flex-none text-blue"
                    />
                    <span>{card.footerTeks}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-border bg-surface px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-primary">
                  {current.label} · {current.levelNote}
                </span>
                <span
                  aria-hidden="true"
                  className="text-ink-muted/40 max-[640px]:hidden"
                >
                  |
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(current.tags || []).map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="rounded-pill border border-blue-border bg-blue-soft px-2.5 py-0.5 text-[11px] font-semibold text-blue-dark"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue"
                  href={waLink(waNumber, program.konsultasiWaMessage)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {program.konsultasiTeks}
                  <Icon name="arrowRight" size={14} />
                </a>

                <a
                  className="inline-flex items-center justify-center gap-1.5 rounded-pill bg-[linear-gradient(180deg,#1c3a97_0%,#142d88_100%)] px-4 py-2 text-xs font-bold text-white shadow-[0_16px_30px_-16px_rgba(20,45,136,0.75)]"
                  href={waLink(waNumber, current.waMessage)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {current.ctaLabel}
                  <Icon name="arrowUpRight" size={14} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
