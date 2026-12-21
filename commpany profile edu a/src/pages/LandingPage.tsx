import React, { useRef, useState } from 'react'
import api from '@/services/api'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap'
import SiteHeader from '@/components/euda/layout/SiteHeader'
import SiteFooter from '@/components/euda/layout/SiteFooter'
import HeroSection from '@/components/euda/sections/HeroSection'
import LogoSection from '@/components/euda/sections/LogoSection'
import ProgramSection from '@/components/euda/sections/ProgramSection'
import FeaturesSection from '@/components/euda/sections/FeaturesSection'
import AboutSection from '@/components/euda/sections/AboutSection'
import VisiMisiSection from '@/components/euda/sections/VisiMisiSection'
import TutorsReviewsSection, {
  type PublicReview,
  type PublicTutor,
  type ReviewStats,
} from '@/components/euda/sections/TutorsReviewsSection'
import GallerySection from '@/components/euda/sections/GallerySection'
import CtaSection from '@/components/euda/sections/CtaSection'
import ContactSection from '@/components/euda/sections/ContactSection'

export const LandingPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null)
  const [publicTutors, setPublicTutors] = useState<PublicTutor[]>([])
  const [publicReviews, setPublicReviews] = useState<PublicReview[]>([])
  const [reviewStats, setReviewStats] = useState<ReviewStats>({
    total: 0,
    average_rating: 0,
  })

  React.useEffect(() => {
    api
      .get('/management/tutors')
      .then((res) => {
        if (Array.isArray(res.data?.tutors)) {
          setPublicTutors(res.data.tutors)
        }
      })
      .catch(() => {})

    api
      .get('/management/reviews')
      .then((res) => {
        if (Array.isArray(res.data?.reviews)) {
          setPublicReviews(res.data.reviews)
        }
        setReviewStats({
          total: Number(res.data?.total || 0),
          average_rating: Number(res.data?.average_rating || 0),
        })
      })
      .catch(() => {})
  }, [])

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
        Lewati ke konten utama
      </a>

      <main id="main">
        <HeroSection />
        <LogoSection />
        <ProgramSection />
        <FeaturesSection />
        <AboutSection />
        <VisiMisiSection />
        <TutorsReviewsSection
          tutors={publicTutors}
          reviews={publicReviews}
          reviewStats={reviewStats}
        />
        <GallerySection />
        <CtaSection />
        <ContactSection />
      </main>

      <SiteFooter />
      <SiteHeader />
    </div>
  )
}

export default LandingPage

