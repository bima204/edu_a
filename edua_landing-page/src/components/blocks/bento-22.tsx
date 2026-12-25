import { Video } from 'lucide-react'
import { useSite } from '@/services/siteContext'
import type { BentoGridCalendarEvent } from '@/types/site'

const VARIANT_CLASSES: Record<BentoGridCalendarEvent['variant'], string> = {
  primary: 'border border-blue-border bg-white text-ink shadow-xs',
  light: 'border border-border bg-white text-ink shadow-xs',
  dark: 'bg-[#0f2167] text-white shadow-sm',
  soft: 'border border-blue-border bg-blue-soft/70 text-[#0f2167]',
  faded: 'border border-border bg-white/80 text-ink-soft opacity-65',
}

export default function Bento22() {
  const { data } = useSite()
  const bg = data.settings.keunggulan.bentoGrid
  const monthLabel = bg?.card4MonthLabel || 'September'
  const weekBadge = bg?.card4WeekBadge || 'Minggu 36'
  const days = (bg?.card4Days || []).slice(0, 5)
  const hours = (bg?.card4Hours || ['14', '15', '16', '17']).slice(0, 4)
  const events = bg?.card4Events || []
  const judul = bg?.card4Judul || 'Jadwal fleksibel & teratur'
  const deskripsi =
    bg?.card4Deskripsi ||
    'Atur hari dan jam belajar sesuai rutinitas sekolah atau kerja—bisa tatap muka di rumah maupun kelas online.'

  return (
    <div className="relative flex h-full min-h-[120px] flex-col justify-between overflow-hidden rounded-[24px] border border-border bg-white p-2 text-ink shadow-[0_24px_60px_-38px_rgba(15,33,103,0.18)]">
      {/* Calendar widget */}
      <div className="relative mx-auto w-full flex-1 overflow-hidden rounded-[18px] border border-border bg-surface/65 p-3.5">
        {/* Month header */}
        <div className="flex items-center gap-2 border-b border-border pb-2.5">
          <span className="text-[12.5px] font-bold text-ink">{monthLabel}</span>
          <span className="rounded-full border border-blue-border bg-blue-soft px-2 py-0.5 text-[10px] font-bold text-blue">
            {weekBadge}
          </span>
        </div>

        {/* Day columns */}
        <div className="mt-2.5 grid grid-cols-[24px_repeat(5,minmax(0,1fr))] items-center gap-1 text-center text-[10px]">
          <span />
          {days.map((d, i) => (
            <div key={`${d.label}-${i}`} className="flex items-center justify-center gap-0.5">
              <span className={d.active ? 'font-bold text-[#0f2167]' : 'text-ink-muted'}>
                {d.label}
              </span>
              <span
                className={`inline-grid size-5 place-items-center rounded-full text-[9.5px] font-bold ${d.active ? 'bg-[#0f2167] text-white' : 'text-ink-soft'
                  }`}
              >
                {d.num}
              </span>
            </div>
          ))}
        </div>

        {/* Time grid */}
        <div className="relative mt-2 grid grid-cols-[24px_repeat(5,minmax(0,1fr))] grid-rows-4 gap-x-1 gap-y-0">
          {hours.map((hour, rowIdx) => (
            <div
              key={`${hour}-${rowIdx}`}
              className="col-span-full grid grid-cols-[24px_repeat(5,minmax(0,1fr))] border-t border-dashed border-slate-200 py-2.5"
              style={{ gridRow: rowIdx + 1 }}
            >
              <span className="-mt-2 text-[9.5px] font-semibold text-ink-muted">{hour}</span>
              <span className="border-l border-slate-200/60" />
              <span className="border-l border-slate-200/60" />
              <span className="border-l border-slate-200/60" />
              <span className="border-l border-slate-200/60" />
              <span className="border-l border-slate-200/60" />
            </div>
          ))}

          {/* Current time indicator line */}
          <div className="pointer-events-none absolute left-[44%] right-[16%] top-[53%] z-20 flex items-center">
            <span className="size-1.5 rounded-full bg-blue" />
            <span className="h-px flex-1 bg-blue" />
          </div>

          {events.map((ev, idx) => {
            const variantClass = VARIANT_CLASSES[ev.variant] || VARIANT_CLASSES.light
            const avatars = (ev.avatars || []).filter(Boolean)
            const col = Math.min(6, Math.max(2, Number(ev.col) || 2))
            const row = Math.min(4, Math.max(1, Number(ev.row) || 1))
            const rowSpan = Math.min(2, Math.max(1, Number(ev.rowSpan) || 1))

            return (
              <div
                key={`${ev.title}-${idx}`}
                style={{
                  gridColumnStart: col,
                  gridRowStart: row,
                  gridRowEnd: rowSpan > 1 ? `span ${rowSpan}` : undefined,
                }}
                className={`z-10 m-0.5 flex flex-col justify-between rounded-lg p-1.5 text-[9px] ${variantClass}`}
              >
                <span className="truncate font-bold">{ev.title}</span>
                {avatars.length > 0 && (
                  <div className="mt-1.5 flex items-center justify-between">
                    <div className="flex -space-x-1">
                      {avatars.slice(0, 2).map((src, aIdx) => (
                        <img
                          key={aIdx}
                          src={src}
                          alt=""
                          className={`size-3.5 rounded-full object-cover ${
                            ev.variant === 'dark' ? 'ring-1 ring-[#0f2167]' : 'ring-1 ring-white'
                          }`}
                        />
                      ))}
                    </div>
                    {ev.variant === 'soft' ? (
                      <span className="size-2 rounded-full bg-emerald-500" />
                    ) : (
                      <Video
                        className={`size-2.5 ${
                          ev.variant === 'dark'
                            ? 'text-sky-300'
                            : ev.variant === 'primary'
                              ? 'text-blue'
                              : 'text-ink-muted'
                        }`}
                      />
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom fade inside calendar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-12 bg-gradient-to-t from-surface/95 to-transparent"
        />
      </div>

      {/* Bottom copy */}
      <div className="relative z-10 mt-3.5">
        <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
          {judul}
        </h3>
        <p className="mt-2 text-[13.5px] leading-[1.6] text-ink-muted">
          {deskripsi}
        </p>
      </div>
    </div>
  )
}
