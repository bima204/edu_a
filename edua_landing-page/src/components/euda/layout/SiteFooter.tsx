import { Link } from 'react-router-dom'
import { useSite } from '@/services/siteContext'
import { mailLink, telLink, waLink } from '@/utils/links'
import Icon from '../ui/Icon'

export default function SiteFooter() {
  const { data } = useSite()
  const { umum, kontak, footer } = data.settings
  const logoSrc = umum.logoUrl
  const waNumber = kontak.whatsapp

  return (
    <footer className="border-t border-white/10 bg-[#0b1742] text-white">
      <div className="mx-auto grid w-[min(1120px,calc(100%_-_48px))] grid-cols-[minmax(0,1.5fr)_minmax(0,0.65fr)_minmax(0,0.8fr)_minmax(0,1.15fr)] gap-[clamp(28px,4.5vw,60px)] pb-12 pt-14 max-[960px]:grid-cols-2 max-[640px]:w-[calc(100%_-_36px)] max-[560px]:grid-cols-1 max-[560px]:gap-[30px] max-[560px]:pt-10">
        <div data-reveal className="max-[960px]:col-span-full max-[560px]:col-auto">
          <a
            className="inline-flex rounded-xl bg-white px-3 py-2 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.4)]"
            href="#beranda"
            aria-label={`${umum.namaBrand} — Beranda`}
          >
            {logoSrc ? (
              <img
                className="h-[34px] w-auto object-contain"
                src={logoSrc}
                alt={umum.namaBrand}
              />
            ) : (
              <span className="text-base font-extrabold tracking-tight text-ink">
                {umum.namaBrand}
              </span>
            )}
          </a>
          <p className="mt-4 text-[13.5px] font-semibold leading-[1.5] text-white">
            {umum.tagline}
          </p>
          <p className="mt-2 max-w-[320px] text-[12.5px] leading-[1.7] text-white/70">
            {footer.deskripsi}
          </p>
          <ul className="mt-5 flex gap-2.5" aria-label="Media sosial EduA">
            <li>
              <a
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue hover:border-blue"
                href={kontak.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Icon name="instagram" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue hover:border-blue"
                href={kontak.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Icon name="facebook" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue hover:border-blue"
                href={kontak.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <Icon name="youtube" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue hover:border-blue"
                href={kontak.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Icon name="linkedin" size={16} />
              </a>
            </li>
          </ul>
        </div>

        <nav data-reveal aria-label="Tautan halaman">
          <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
            {footer.judulHalaman}
          </h3>
          <ul className="grid gap-2.5">
            {(footer.halamanLinks || []).map((link, idx) => (
              <li key={`${link.href}-${idx}`}>
                {link.href.startsWith('/') ? (
                  <Link
                    className="text-[13px] text-white/70 transition-colors duration-200 hover:text-white"
                    to={link.href}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    className="text-[13px] text-white/70 transition-colors duration-200 hover:text-white"
                    href={link.href}
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <nav data-reveal aria-label="Tautan portal dan program">
          <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
            {footer.judulPortal}
          </h3>
          <ul className="grid gap-2.5">
            {(footer.portalLinks || []).map((link, idx) => {
              const className = link.highlight
                ? 'text-[13px] font-semibold text-amber-300 transition-colors duration-200 hover:text-amber-200'
                : 'text-[13px] text-white/70 transition-colors duration-200 hover:text-white'
              const key = `${link.href}-${idx}`

              if (link.href === 'whatsapp') {
                return (
                  <li key={key}>
                    <a
                      className={className}
                      href={waLink(waNumber, link.waMessage || '')}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.label}
                    </a>
                  </li>
                )
              }

              if (link.href.startsWith('/')) {
                return (
                  <li key={key}>
                    <Link className={className} to={link.href}>
                      {link.label}
                    </Link>
                  </li>
                )
              }

              return (
                <li key={key}>
                  <a className={className} href={link.href}>
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div data-reveal>
          <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white/90">
            {footer.judulKontak}
          </h3>
          <ul className="grid gap-3">
            <li className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-white/70">
              <Icon name="mapPin" size={15} className="mt-[2px] flex-none text-sky-400" />
              <span>{kontak.alamat}</span>
            </li>
            <li className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-white/70">
              <Icon name="phone" size={15} className="mt-[2px] flex-none text-sky-400" />
              <a className="text-white/70 transition-colors hover:text-white" href={telLink(kontak.telepon)}>
                {kontak.telepon}
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-white/70">
              <Icon name="mail" size={15} className="mt-[2px] flex-none text-sky-400" />
              <a className="text-white/70 transition-colors hover:text-white" href={mailLink(kontak.email)}>
                {kontak.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-white/70">
              <Icon name="clock" size={15} className="mt-[2px] flex-none text-sky-400" />
              <span>{kontak.jamOperasional}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex w-[min(1120px,calc(100%_-_48px))] items-center justify-between gap-4 border-t border-white/10 pb-6 pt-5 text-[11.5px] text-white/60 max-[640px]:w-[calc(100%_-_36px)] max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-2">
        <p>{footer.copyright}</p>
        <a className="font-semibold text-white/80 transition-colors hover:text-white" href="#beranda">
          {footer.kembaliKeAtas}
        </a>
      </div>
    </footer>
  )
}
