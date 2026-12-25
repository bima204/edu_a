import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useSite } from '@/services/siteContext'
import ButtonLink from '../ui/ButtonLink'
import ConcaveCarousel from '../ui/ConcaveCarousel'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

export interface PublicTutor {
  id: number
  nip: string
  nama_lengkap: string
  status_kepegawaian: string
  cabang_nama: string | null
  total_mengajar: number
  foto_url?: string | null
}

const FALLBACK_IMAGES = [
  '/images/hero-bimbel.jpg',
  '/images/program-sd-smp.jpg',
  '/images/program-sma-utbk.jpg',
  '/images/program-mahasiswa-umum.jpg',
]

export default function TutorSection() {
  const { data } = useSite()
  const { tutor_ulasan: copy, umum } = data.settings
  const [remoteTutors, setRemoteTutors] = useState<PublicTutor[]>([])
  const useLocal = copy.sumberDataTutor !== 'management' && Array.isArray(data.tutors)

  useEffect(() => {
    if (useLocal) return
    api
      .get('/management/tutors')
      .then((res) => {
        if (Array.isArray(res.data?.tutors) && res.data.tutors.length > 0) {
          setRemoteTutors(res.data.tutors)
        } else if (Array.isArray(data.tutors)) {
          setRemoteTutors(data.tutors as PublicTutor[])
        }
      })
      .catch(() => {
        if (Array.isArray(data.tutors)) {
          setRemoteTutors(data.tutors as PublicTutor[])
        }
      })
  }, [useLocal, data.tutors])

  const tutors: PublicTutor[] = useLocal ? (data.tutors as PublicTutor[]) : remoteTutors

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[#f1f5fb] py-[clamp(60px,6.6vw,88px)]"
      id="tutor"
      aria-labelledby="tutors-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow={copy.tutorEyebrow}
            id="tutors-title"
            title={
              <>
                {copy.tutorJudul} <span className="text-blue">{copy.tutorJudulAksen}</span>
              </>
            }
            description={copy.tutorDeskripsi}
          />
          <ButtonLink to={copy.tutorTombolLink} variant="primary" size="sm" className="mb-8">
            {copy.tutorTombolTeks}
            <Icon name="arrowUpRight" size={15} />
          </ButtonLink>
        </div>

        {tutors.length === 0 ? (
          <div
            data-reveal
            className="rounded-xl border border-dashed border-border-strong bg-white/80 p-8 text-center text-[13px] text-ink-muted"
          >
            {copy.tutorKosongTeks}
          </div>
        ) : (
          <div data-reveal className="mt-2">
            <ConcaveCarousel
              items={tutors.slice(0, 8)}
              keyExtractor={(t) => t.id}
              renderItem={(t, idx, isActive) => {
                const imgSrc = t.foto_url || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]

                return (
                  <article
                    className={`group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-[24px] border bg-[#0b1742] text-white transition-all duration-300 ${
                      isActive
                        ? 'border-blue-border/70 shadow-[0_28px_60px_-24px_rgba(11,23,66,0.55)]'
                        : 'border-white/15 shadow-[0_18px_40px_-26px_rgba(15,33,103,0.35)]'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={t.nama_lengkap}
                      loading="lazy"
                      onError={(e) => {
                        const fallback = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]
                        if (e.currentTarget.src !== window.location.origin + fallback) {
                          e.currentTarget.src = fallback
                        }
                      }}
                      className="absolute inset-0 size-full object-cover object-top"
                    />
                    {/* Deep blue bottom gradient overlay for crisp text legibility */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0b1742] via-[#0b1742]/55 to-transparent"
                    />

                    {/* Status pill top-right */}
                    <span className="absolute right-3.5 top-3.5 rounded-pill border border-white/25 bg-[#0f2167]/80 px-2.5 py-1 text-[9.5px] font-bold capitalize text-white backdrop-blur-sm">
                      {t.status_kepegawaian.replace(/_/g, ' ')}
                    </span>

                    {/* Tutor info */}
                    <div className="relative z-10 p-5">
                      <h3 className="truncate text-[16px] font-bold tracking-[-0.02em] text-white">
                        {t.nama_lengkap}
                      </h3>
                      <p className="mt-0.5 truncate text-[11.5px] text-white/75">
                        {t.cabang_nama || umum.namaBrand} · {t.nip}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px] font-semibold text-white/90">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="calendar" size={13} className="text-sky-300" />
                          {t.total_mengajar} {copy.sesiLabel}
                        </span>
                      </div>
                    </div>
                  </article>
                )
              }}
            />
          </div>
        )}
      </div>
    </section>
  )
}
