import { useEffect, useState } from 'react'
import { useSite } from '@/services/siteContext'
import ButtonLink from '../ui/ButtonLink'
import GradualBlur from '../ui/GradualBlur'
import Icon from '../ui/Icon'

export default function SiteHeader() {
  const { data } = useSite()
  const { umum, tombol, header } = data.settings
  const navItems = header.navItems || []
  const [isOpen, setIsOpen] = useState(false)
  const [activeHref, setActiveHref] = useState<string>('')

  useEffect(() => {
    const sectionIds = navItems
      .filter((item) => item.href.startsWith('#'))
      .map((item) => item.href.replace('#', ''))

    let ticking = false
    const handleScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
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
      })
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [navItems])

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
      <div className="hidden md:block">
        <GradualBlur
          position="top"
          target="page"
          height="clamp(108px, 14vw, 140px)"
          strength={1.2}
          layers={3}
          curve="bezier"
          exponential
          saturation={1.15}
          duration={0.35}
          autoHide
          zIndex={-1}
        />
      </div>

      <div className="relative flex justify-center px-3 pt-4 max-[640px]:pt-3">
        <div className="relative flex w-full max-w-[1120px] items-center justify-between gap-3 min-[1081px]:grid min-[1081px]:grid-cols-[1fr_auto_1fr]">
          <a
            className="inline-flex flex-none items-center justify-self-start rounded-[18px] border border-border bg-white px-3 py-2 shadow-[0_14px_30px_-18px_rgba(10,35,90,0.45)] transition-transform duration-300 hover:scale-[1.03]"
            href="#beranda"
            aria-label={`${umum.namaBrand} — Beranda`}
            onClick={closeMenu}
          >
            {logoSrc ? (
              <img
                className="h-[26px] w-auto object-contain max-[560px]:h-[24px]"
                src={logoSrc}
                alt={umum.namaBrand}
              />
            ) : (
              <span className="text-sm font-extrabold tracking-tight text-ink">
                {umum.namaBrand}
              </span>
            )}
          </a>

          <nav
            className={`flex items-center justify-self-center rounded-pill border border-white/15 p-[5px] shadow-[0_16px_34px_-22px_rgba(10,35,90,0.55)] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] max-[1080px]:absolute max-[1080px]:left-0 max-[1080px]:right-0 max-[1080px]:top-[calc(100%_+_10px)] max-[1080px]:block max-[1080px]:rounded-[20px] max-[1080px]:p-3 max-[1080px]:shadow-[0_24px_50px_-26px_rgba(10,35,90,0.6)] ${isOpen
              ? 'max-[1080px]:visible max-[1080px]:translate-y-0 max-[1080px]:scale-100 max-[1080px]:opacity-100'
              : 'max-[1080px]:invisible max-[1080px]:-translate-y-3 max-[1080px]:scale-[0.97] max-[1080px]:opacity-0'
              }`}
            id="primary-navigation"
            aria-label="Navigasi utama"
            style={{ backgroundColor: tombol.navBg }}
          >
            <ul className="flex items-center gap-[2px] max-[1080px]:grid max-[1080px]:grid-cols-2 max-[1080px]:gap-[2px] max-[560px]:grid-cols-1">
              {navItems.map((item, idx) => {
                const isActive = activeHref === item.href
                return (
                  <li key={`${item.href}-${idx}`}>
                    <a
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-pill px-[13px] py-[8px] text-[12.5px] font-semibold transition-all duration-200 hover:bg-white/10 max-[1080px]:px-[14px] max-[1080px]:py-3 max-[1080px]:text-sm ${isActive
                        ? 'bg-white shadow-[0_8px_18px_-8px_rgba(0,0,0,0.25)]'
                        : ''
                        }`}
                      href={item.href}
                      onClick={() => {
                        setActiveHref(item.href)
                        closeMenu()
                      }}
                      style={{
                        color: isActive ? tombol.navBg : tombol.navText,
                        backgroundColor: isActive ? '#ffffff' : undefined,
                        transitionDelay: isOpen ? `${idx * 25}ms` : '0ms',
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>

            <div className="hidden max-[1080px]:mt-[10px] max-[1080px]:grid max-[1080px]:grid-cols-2 max-[1080px]:gap-2">
              <ButtonLink
                className="w-full"
                to={tombol.navLink}
                variant="ghost"
                size="sm"
                onClick={closeMenu}
              >
                {tombol.navTeks}
              </ButtonLink>
              <ButtonLink
                className="w-full"
                to={header.loginLink}
                size="sm"
                onClick={closeMenu}
              >
                {header.loginTeks}
                <Icon name="arrowUpRight" size={15} />
              </ButtonLink>
            </div>
          </nav>

          <div className="flex flex-none items-center justify-self-end gap-[8px]">
            <div className="flex items-center gap-2 max-[1080px]:hidden">
              <ButtonLink to={header.loginLink} variant="ghost" size="sm">
                {header.loginTeks}
                <Icon name="arrowUpRight" size={15} />
              </ButtonLink>
            </div>

            <button
              type="button"
              className="hidden cursor-pointer items-center gap-[7px] rounded-pill border border-border bg-ink px-4 py-[10px] text-[12.5px] font-bold text-white shadow-[0_16px_32px_-18px_rgba(6,16,40,0.7)] transition-all duration-300 hover:bg-[#16233f] active:scale-95 max-[1080px]:inline-flex"
              aria-expanded={isOpen}
              aria-controls="primary-navigation"
              aria-label={isOpen ? header.menuTutupTeks : header.menuBukaTeks}
              onClick={() => setIsOpen((open) => !open)}
            >
              <Icon name={isOpen ? 'close' : 'menu'} size={17} />
              <span>{isOpen ? header.menuTutupTeks : header.menuBukaTeks}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
