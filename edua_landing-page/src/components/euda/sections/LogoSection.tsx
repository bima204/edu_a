import { useSite } from '@/services/siteContext'
import Icon from '../ui/Icon'
import LogoLoop, { LogoLoopItem } from '../ui/LogoLoop'

export default function LogoSection() {
  const { data } = useSite()
  const { logo_klien } = data.settings
  const items = logo_klien.items || []

  return (
    <section
      className="relative bg-white pb-6 pt-12 max-[640px]:pb-4 max-[640px]:pt-[38px]"
      aria-label="Brand dan institusi yang mempercayai EduA"
    >
      <div className="mx-auto w-[min(1120px,calc(100%_-_48px))] text-center max-[640px]:w-[calc(100%_-_36px)]">
        <h2
          data-reveal
          className="text-[clamp(18px,2.1vw,23px)] font-semibold leading-[1.3] tracking-[-0.025em] text-ink"
        >
          {logo_klien.judulPrefix}{' '}
          <strong className="font-bold text-blue">{logo_klien.judulHighlight}</strong>{' '}
          {logo_klien.judulSuffix}
        </h2>

        {items.length > 0 && (
          <div data-reveal className="relative mx-auto mt-7 max-w-[980px] max-[640px]:mt-5">
            <LogoLoop
              ariaLabel="Brand dan institusi tempat alumni EduA Indonesia berkarier"
              logoHeight={30}
              gap={48}
              speed={70}
              hoverSpeed={0}
              fadeOut
              fadeOutWidth={0.14}
              scaleOnHover
              scrollBoost={0.2}
              labels="inline"
              className="text-ink-soft"
            >
              {items.map((item, idx) => (
                <LogoLoopItem
                  key={`${item.nama}-${idx}`}
                  title={item.nama}
                  hoverColor={item.hoverColor}
                  node={
                    item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={item.nama}
                        className="h-[30px] w-auto max-w-[96px] object-contain"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                        style={{ backgroundColor: item.warna }}
                      >
                        {item.huruf}
                      </span>
                    )
                  }
                />
              ))}
            </LogoLoop>
          </div>
        )}

        <p
          data-reveal
          className="mt-7 inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted max-[640px]:mt-5 max-[640px]:text-[10px]"
        >
          <Icon name="shield" size={13} />
          {logo_klien.catatan}
        </p>
      </div>
    </section>
  )
}
