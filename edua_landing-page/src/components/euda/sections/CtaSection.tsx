import { useSite } from '@/services/siteContext'
import { waLink } from '@/utils/links'
import ButtonLink from '../ui/ButtonLink'
import Icon from '../ui/Icon'

export default function CtaSection() {
  const { data } = useSite()
  const { cta, kontak, tombol } = data.settings
  const waNumber = kontak.whatsapp

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] bg-white py-[clamp(60px,6.6vw,88px)]"
      aria-labelledby="cta-title"
    >
      <div className="mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div className="relative overflow-hidden rounded-2xl bg-cta px-[clamp(22px,5vw,60px)] py-[clamp(46px,7vw,78px)] text-center text-white shadow-card max-[560px]:rounded-[24px]">
          <span
            className="pointer-events-none absolute -bottom-[120px] -left-[60px] h-[280px] w-[230px] rotate-[18deg] rounded-[38px] border border-white/[0.22] bg-[linear-gradient(150deg,rgba(255,255,255,0.2),rgba(255,255,255,0.02))]"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -right-[50px] -top-[130px] h-[280px] w-[230px] rotate-[-18deg] rounded-[38px] border border-white/[0.22] bg-[linear-gradient(150deg,rgba(255,255,255,0.2),rgba(255,255,255,0.02))]"
            aria-hidden="true"
          />

          <div data-reveal className="relative z-[1] mx-auto max-w-[760px]">
            <h2
              className="text-[clamp(30px,4.4vw,48px)] font-bold leading-[1.1] tracking-[-0.04em] text-balance [text-shadow:0_10px_36px_rgba(10,36,100,0.2)]"
              id="cta-title"
            >
              {cta.judul}
            </h2>
            <p className="mx-auto mt-[14px] max-w-[600px] text-sm leading-[1.68] text-white/90 max-[560px]:text-[13px]">
              {cta.subjudul}
            </p>
          </div>

          <div
            data-reveal
            className="relative z-[1] mx-auto mt-[26px] flex w-[min(540px,100%)] items-center justify-between gap-[8px] rounded-pill border border-white/60 bg-white/[0.24] py-[6px] pl-5 pr-[6px] backdrop-blur-[12px] max-[560px]:pl-4 max-[480px]:flex-col max-[480px]:gap-[10px] max-[480px]:rounded-[24px] max-[480px]:p-3"
          >
            <a
              href={waLink(waNumber, cta.waPesan)}
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-left text-xs font-semibold text-white/[0.95] underline-offset-4 hover:underline max-[560px]:text-[11px] max-[480px]:text-center"
            >
              {cta.waTeks}
            </a>
            <ButtonLink
              className="max-[480px]:w-full"
              to={cta.tombolLink || tombol.ctaUtamaLink}
              variant="accent"
              size="sm"
              style={{ background: cta.tombolBg, color: cta.tombolText }}
            >
              {cta.tombolTeks}
              <Icon name="arrowUpRight" size={15} />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
