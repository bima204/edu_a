import { useSite } from '@/services/siteContext'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

export default function VisiMisiSection() {
  const { data } = useSite()
  const { visi_misi } = data.settings

  const misiItems = visi_misi.misiList || []

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[radial-gradient(50%_50%_at_10%_10%,rgba(245,158,11,0.08),transparent_65%),#fcfaf5] py-[clamp(60px,6.6vw,88px)]"
      id="visi-misi"
      aria-labelledby="visi-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <SectionHeading
          id="visi-title"
          eyebrow={visi_misi.eyebrow}
          title={visi_misi.judulSection}
        />

        <div className="mx-auto grid max-w-[1040px] grid-cols-12 gap-6 max-[880px]:grid-cols-1">
          <article
            data-reveal
            className="relative col-span-5 flex flex-col justify-between overflow-hidden rounded-2xl bg-[linear-gradient(155deg,#0b1742_0%,#142b73_100%)] p-[clamp(28px,3.5vw,40px)] text-white shadow-[0_24px_60px_-28px_rgba(11,23,66,0.55)] ring-1 ring-white/10 max-[880px]:col-span-1"
          >
            {/* Watermark Kompas Navigasi */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-10 size-52 text-white/[0.06]"
              viewBox="0 0 120 120"
              fill="none"
            >
              <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="1.2" />
              <path d="M60 10L67 53L110 60L67 67L60 110L53 67L10 60L53 53L60 10Z" fill="currentColor" />
            </svg>

            <div>
              <div className="mb-6 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm">
                  <Icon name="target" size={22} />
                </span>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/65">
                  {visi_misi.visiBadge}
                </span>
              </div>

              <h3 className="mb-3 text-[22px] font-semibold tracking-[-0.025em] text-white">
                {visi_misi.visiJudul}
              </h3>
              <p className="text-[14.5px] leading-[1.78] text-white/85">
                {visi_misi.visiIsi}
              </p>
            </div>

            <div className="mt-8 flex items-center gap-3 pt-4">
              <span className="block h-1 w-12 rounded-full bg-amber-400" aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                {visi_misi.visiPenutup}
              </span>
            </div>
          </article>

          <article
            data-reveal
            className="col-span-7 flex flex-col justify-center rounded-2xl border border-border/80 bg-white p-[clamp(28px,3.5vw,40px)] shadow-[0_24px_60px_-32px_rgba(15,23,42,0.12)] max-[880px]:col-span-1"
          >
            <div className="mb-6 flex items-center gap-3.5">
              <span className="grid size-11 flex-none place-items-center rounded-xl bg-blue-soft text-blue">
                <Icon name="compass" size={22} />
              </span>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  {visi_misi.misiBadge}
                </span>
                <h3 className="text-[22px] font-semibold tracking-[-0.025em] text-ink">
                  {visi_misi.misiJudul}
                </h3>
              </div>
            </div>

            <ol className="divide-y divide-slate-100">
              {misiItems.map((item: string, idx: number) => (
                <li key={idx} className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0">
                  <span className="mt-0.5 grid size-7 flex-none place-items-center rounded-lg bg-blue-soft/80 text-[11px] font-bold tabular-nums text-blue">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-[13.5px] leading-[1.68] text-ink-soft">{item}</p>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  )
}
