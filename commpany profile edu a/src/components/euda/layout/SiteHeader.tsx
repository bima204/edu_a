import { useEffect, useState } from 'react'
import { useSite } from '@/services/siteContext'
import ButtonLink from '../ui/ButtonLink'
import GradualBlur from '../ui/GradualBlur'
import Icon from '../ui/Icon'

const NAV_ITEMS = [
  { label: 'Program', href: '#program' },
  { label: 'Keunggulan', href: '#fitur' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Visi & Misi', href: '#visi-misi' },
  { label: 'Tutor', href: '#tutor' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
]

export default function SiteHeader() {
  const { data } = useSite()
  const { umum, tombol } = data.settings
  const [isOpen, setIsOpen] = useState(false)
  const [activeHref, setActiveHref] = useState<string>('')

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.href.replace('#', ''))

    const handleScroll = () => {
      if (window.scrollY < 260) {
        setActiveHref('')
        return
      }

      const scrollPos = window.scrollY + 180
      let current = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= scrollPos) {
          current = `#${id}`
        }
      }
      setActiveHref(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const closeMenu = () => setIsOpen(false)
  const logoSrc = umum.logoUrl || '/images/logo-edua.png'

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <GradualBlur
        position="top"
        target="page"
        height="clamp(108px, 14vw, 140px)"
        strength={1.2}
        layers={8}
        curve="bezier"
        exponential
        saturation={1.15}
        duration={0.35}
        autoHide
        zIndex={-1}
      />

      <div className="relative flex justify-center px-3 pt-4 max-[640px]:pt-3">
        <div className="relative flex w-full max-w-[1120px] items-center justify-between gap-3 min-[1081px]:grid min-[1081px]:grid-cols-[1fr_auto_1fr]">
          <a
            className="inline-flex flex-none items-center justify-self-start rounded-[18px] border border-border bg-white px-3 py-2 shadow-[0_14px_30px_-18px_rgba(10,35,90,0.45)] transition-transform duration-300 hover:scale-[1.03]"
            href="#beranda"
            aria-label={`${umum.namaBrand || 'EduA Indonesia'} — Beranda`}
            onClick={closeMenu}
          >
            <img
              className="h-[26px] w-auto object-contain max-[560px]:h-[24px]"
              src={logoSrc}
              alt={umum.namaBrand || 'EduA Indonesia'}
            />
          </a>

          <nav
            className={`flex items-center justify-self-center rounded-pill border border-border bg-white p-[5px] shadow-[0_16px_34px_-22px_rgba(10,35,90,0.4)] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] max-[1080px]:absolute max-[1080px]:left-0 max-[1080px]:right-0 max-[1080px]:top-[calc(100%_+_10px)] max-[1080px]:block max-[1080px]:rounded-[20px] max-[1080px]:p-3 max-[1080px]:shadow-[0_24px_50px_-26px_rgba(10,35,90,0.5)] ${
              isOpen
                ? 'max-[1080px]:visible max-[1080px]:translate-y-0 max-[1080px]:scale-100 max-[1080px]:opacity-100'
                : 'max-[1080px]:invisible max-[1080px]:-translate-y-3 max-[1080px]:scale-[0.97] max-[1080px]:opacity-0'
            }`}
            id="primary-navigation"
            aria-label="Navigasi utama"
          >
            <ul className="flex items-center gap-[2px] max-[1080px]:grid max-[1080px]:grid-cols-2 max-[1080px]:gap-[2px] max-[560px]:grid-cols-1">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeHref === item.href
                return (
                  <li key={item.href}>
                    <a
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-pill px-[13px] py-[8px] text-[12.5px] font-semibold transition-all duration-200 max-[1080px]:px-[14px] max-[1080px]:py-3 max-[1080px]:text-sm ${
                        isActive
                          ? 'bg-[#0f2167] text-white shadow-[0_8px_18px_-8px_rgba(15,33,103,0.65)]'
                          : 'text-primary-dark hover:bg-blue-soft hover:text-blue max-[1080px]:text-ink max-[1080px]:hover:bg-blue-soft max-[1080px]:hover:text-blue'
                      }`}
                      href={item.href}
                      onClick={() => {
                        setActiveHref(item.href)
                        closeMenu()
                      }}
                      style={{ transitionDelay: isOpen ? `${idx * 25}ms` : '0ms' }}
                    >
                      {isActive && (
                        <span className="size-1.5 rounded-full bg-[#e31e24]" aria-hidden="true" />
                      )}
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>

            <div className="hidden max-[1080px]:mt-[10px] max-[1080px]:grid max-[1080px]:grid-cols-2 max-[1080px]:gap-2">
              <ButtonLink
                className="w-full"
                to={tombol.navLink || '/daftar'}
                variant="ghost"
                size="sm"
                onClick={closeMenu}
              >
                {tombol.navTeks || 'Daftar'}
              </ButtonLink>
              <ButtonLink
                className="w-full"
                to="/login"
                size="sm"
                onClick={closeMenu}
              >
                Masuk
                <Icon name="arrowUpRight" size={15} />
              </ButtonLink>
            </div>
          </nav>

          <div className="flex flex-none items-center justify-self-end gap-[8px]">
            <div className="flex items-center gap-2 max-[1080px]:hidden">
              <ButtonLink to={tombol.navLink || '/daftar'} variant="ghost" size="sm">
                {tombol.navTeks || 'Daftar'}
              </ButtonLink>
              <ButtonLink to="/login" variant="primary" size="sm">
                Masuk
                <Icon name="arrowUpRight" size={15} />
              </ButtonLink>
            </div>

            <button
              type="button"
              className="hidden cursor-pointer items-center gap-[7px] rounded-pill border border-border bg-ink px-4 py-[10px] text-[12.5px] font-bold text-white shadow-[0_16px_32px_-18px_rgba(6,16,40,0.7)] transition-all duration-300 hover:bg-[#16233f] active:scale-95 max-[1080px]:inline-flex"
              aria-expanded={isOpen}
              aria-controls="primary-navigation"
              aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setIsOpen((open) => !open)}
            >
              <Icon name={isOpen ? 'close' : 'menu'} size={17} />
              <span>{isOpen ? 'Tutup' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
