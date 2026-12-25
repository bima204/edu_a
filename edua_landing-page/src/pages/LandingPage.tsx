import React, { Suspense, lazy, useRef } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap'
import SiteHeader from '@/components/euda/layout/SiteHeader'
import HeroSection from '@/components/euda/sections/HeroSection'
import LogoSection from '@/components/euda/sections/LogoSection'
import { useSite } from '@/services/siteContext'
import { buildLandingDocument } from '@/utils/landingCode'

const ProgramSection = lazy(() => import('@/components/euda/sections/ProgramSection'))
const FeaturesSection = lazy(() => import('@/components/euda/sections/FeaturesSection'))
const AboutSection = lazy(() => import('@/components/euda/sections/AboutSection'))
const VisiMisiSection = lazy(() => import('@/components/euda/sections/VisiMisiSection'))
const TutorSection = lazy(() => import('@/components/euda/sections/TutorSection'))
const ReviewsSection = lazy(() => import('@/components/euda/sections/ReviewsSection'))
const GallerySection = lazy(() => import('@/components/euda/sections/GallerySection'))
const CtaSection = lazy(() => import('@/components/euda/sections/CtaSection'))
const SiteFooter = lazy(() => import('@/components/euda/layout/SiteFooter'))

export const DefaultLandingPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null)
  const { data } = useSite()
  const skipLinkTeks = data.settings.umum.skipLinkTeks
  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]', pageRef.current)
      if (!targets.length) return

      gsap.set(targets, { autoAlpha: 0, y: 26 })

      const triggers = ScrollTrigger.batch(targets, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          })
        },
      })

      ScrollTrigger.refresh()

      return () => {
        triggers.forEach((trigger) => trigger.kill())
      }
    },
    { scope: pageRef },
  )

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-ink">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        href="#main"
      >
        {skipLinkTeks}
      </a>

      <main id="main">
        <HeroSection />
        <LogoSection />
        <Suspense fallback={null}>
          <ProgramSection />
          <FeaturesSection />
          <AboutSection />
          <VisiMisiSection />
          <TutorSection />
          <ReviewsSection />
          <GallerySection />
          <CtaSection />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
      <SiteHeader />
    </div>
  )
}

export const LandingPage: React.FC = () => {
  const { data } = useSite()
  const kodeLanding = data.settings.kode_landing

  if (kodeLanding?.aktif && (kodeLanding.html || '').trim()) {
    const srcDoc = buildLandingDocument(
      { html: kodeLanding.html, css: kodeLanding.css, js: kodeLanding.js },
      {
        baseHref: `${window.location.origin}/`,
        title: `${data.settings.umum.namaBrand} — ${data.settings.umum.tagline}`,
      },
    )
    return (
      <iframe
        title="Landing Page Kustom"
        srcDoc={srcDoc}
        className="fixed inset-0 z-0 h-screen w-screen border-0 bg-white"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
      />
    )
  }

  return <DefaultLandingPage />
}

export default LandingPage

