import Icon from '../ui/Icon'
import LogoLoop, { LogoLoopItem } from '../ui/LogoLoop'

export default function LogoSection() {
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
          Dipercaya talenta dari{' '}
          <strong className="font-bold text-blue">+5.000</strong>{' '}
          alumni yang kini berkarier di
        </h2>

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
            <LogoLoopItem
              title="Google"
              hoverColor="#4285F4"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#4285F4' }}
                >
                  G
                </span>
              }
            />
            <LogoLoopItem
              title="Tokopedia"
              hoverColor="#03AC0E"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#03AC0E' }}
                >
                  T
                </span>
              }
            />
            <LogoLoopItem
              title="Gojek"
              hoverColor="#00AA13"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#00AA13' }}
                >
                  G
                </span>
              }
            />
            <LogoLoopItem
              title="Bank Mandiri"
              hoverColor="#003D79"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#003D79' }}
                >
                  M
                </span>
              }
            />
            <LogoLoopItem
              title="Telkom Indonesia"
              hoverColor="#E4002B"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#E4002B' }}
                >
                  T
                </span>
              }
            />
            <LogoLoopItem
              title="Pertamina"
              hoverColor="#0072BC"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#0072BC' }}
                >
                  P
                </span>
              }
            />
            <LogoLoopItem
              title="Shopee"
              hoverColor="#EE4D2D"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#EE4D2D' }}
                >
                  S
                </span>
              }
            />
            <LogoLoopItem
              title="Traveloka"
              hoverColor="#0064D2"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#0064D2' }}
                >
                  T
                </span>
              }
            />
            <LogoLoopItem
              title="BCA"
              hoverColor="#0060AF"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#0060AF' }}
                >
                  B
                </span>
              }
            />
            <LogoLoopItem
              title="BRI"
              hoverColor="#00529C"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#00529C' }}
                >
                  B
                </span>
              }
            />
            <LogoLoopItem
              title="Unilever"
              hoverColor="#1F36C7"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#1F36C7' }}
                >
                  U
                </span>
              }
            />
            <LogoLoopItem
              title="XL Axiata"
              hoverColor="#0075C9"
              node={
                <span
                  aria-hidden="true"
                  className="grid size-[30px] flex-none place-items-center rounded-[10px] text-[14px] font-extrabold text-white shadow-[0_8px_18px_-10px_rgba(10,35,90,0.6)]"
                  style={{ backgroundColor: '#0075C9' }}
                >
                  X
                </span>
              }
            />
          </LogoLoop>
        </div>

        <p
          data-reveal
          className="mt-7 inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted max-[640px]:mt-5 max-[640px]:text-[10px]"
        >
          <Icon name="shield" size={13} />
          Logo dan nama brand adalah milik masing-masing perusahaan
        </p>
      </div>
    </section>
  )
}
