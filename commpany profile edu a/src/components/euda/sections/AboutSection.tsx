import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useSite } from '@/services/siteContext'
import Icon from '../ui/Icon'

function PlanetNode({
  className,
  size,
  gradient,
  ring = false,
  drift = 8,
  duration = 4,
}: {
  className: string
  size: string
  gradient: string
  ring?: boolean
  drift?: number
  duration?: number
}) {
  return (
    <div
      data-float
      data-drift={drift}
      data-duration={duration}
      className={`pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 md:block ${className}`}
    >
      <div className="relative grid place-items-center">
        {ring && (
          <span
            aria-hidden="true"
            className="absolute h-[44%] w-[165%] -rotate-18 rounded-full border-2 border-amber-300/70"
          />
        )}
        <span
          className={`block rounded-full shadow-[0_10px_24px_-8px_rgba(15,23,42,0.35)] ring-2 ring-white ${size}`}
          style={{ background: gradient }}
        />
      </div>
    </div>
  )
}

function FloatingAvatar({
  src,
  className,
  size = 'size-10',
  drift = 8,
  duration = 3.8,
}: {
  src: string
  className: string
  size?: string
  drift?: number
  duration?: number
}) {
  return (
    <div
      data-float
      data-drift={drift}
      data-duration={duration}
      className={`absolute hidden -translate-x-1/2 -translate-y-1/2 md:block ${className}`}
    >
      <span className="block rounded-full border-[3px] border-white bg-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.42)] ring-1 ring-border">
        <img src={src} alt="" loading="lazy" className={`${size} rounded-full object-cover`} />
      </span>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <strong className="block text-[clamp(27px,3.6vw,42px)] font-bold leading-[1.05] tracking-[-0.045em] text-white">
        {value}
      </strong>
      <span className="mt-1.5 block text-[11px] font-medium leading-[1.35] text-white/75">
        {label}
      </span>
    </div>
  )
}

const DEFAULT_CHIPS = [
  'SD, SMP, SMA, Mahasiswa & Umum',
  'Tutor terseleksi & ramah',
  'Laporan rutin untuk orang tua',
  'Jadwal fleksibel jam & hari',
]

const CHIP_ICONS = ['bookOpen', 'users', 'barChart', 'calendar']

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { data } = useSite()
  const { tentang, statistik } = data.settings

  const statsToRender =
    statistik?.items && statistik.items.length >= 4
      ? statistik.items.slice(0, 4).map((s) => ({ value: s.angka, label: s.label }))
      : [
          { value: '5.000+', label: 'Siswa & Alumni' },
          { value: '180+', label: 'Tutor Aktif' },
          { value: '95%', label: 'Siswa Naik Nilai' },
          { value: '45+', label: 'Area & Cabang' },
        ]

  const chips =
    tentang.poinKeunggulan && tentang.poinKeunggulan.length > 0
      ? tentang.poinKeunggulan
      : DEFAULT_CHIPS

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      const nodes = gsap.utils.toArray<HTMLElement>('[data-float]', sectionRef.current)
      nodes.forEach((node, index) => {
        const drift = Number(node.dataset.drift || 8)
        const duration = Number(node.dataset.duration || 3.8)
        const direction = index % 2 === 0 ? 1 : -1

        gsap.to(node, {
          y: direction * drift,
          x: direction * drift * 0.45,
          rotation: direction * 2,
          duration,
          delay: (index % 4) * 0.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      })

      const arcs = gsap.utils.toArray('[data-arc]', sectionRef.current)
      gsap.to(arcs, {
        opacity: 0.55,
        duration: 2.8,
        delay: (i: number) => i * 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[radial-gradient(60%_55%_at_50%_0%,rgba(59,130,246,0.24),transparent_65%),radial-gradient(45%_40%_at_88%_82%,rgba(227,30,36,0.18),transparent_65%),linear-gradient(180deg,#070f2e_0%,#0f2167_100%)] py-16 text-white"
      id="tentang"
      aria-labelledby="about-title"
    >
      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div className="relative mx-auto max-w-[1060px]" data-reveal>
          {/* Orbit Tata Surya */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 aspect-[1200/620] w-[min(1240px,155vw)] -translate-x-1/2 max-[760px]:w-[170vw]"
          >
            <svg viewBox="0 0 1200 620" fill="none" className="absolute inset-0 size-full">
              <circle
                data-arc
                cx="600"
                cy="620"
                r="580"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.5"
                strokeDasharray="6 8"
              />
              <circle data-arc cx="600" cy="620" r="490" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
              <circle
                data-arc
                cx="600"
                cy="620"
                r="400"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
              {/* Bintang kecil di lintasan orbit */}
              <circle cx="290" cy="180" r="2.5" fill="#fde047" opacity="0.8" />
              <circle cx="910" cy="175" r="2.5" fill="#ffffff" opacity="0.8" />
              <circle cx="445" cy="95" r="2" fill="#f59e0b" opacity="0.85" />
              <circle cx="765" cy="90" r="2" fill="#93c5fd" opacity="0.85" />
              <circle cx="170" cy="310" r="1.5" fill="#ffffff" opacity="0.6" />
              <circle cx="1040" cy="300" r="1.8" fill="#fde047" opacity="0.7" />
            </svg>

            {/* Matahari / Inti Orbit di puncak lengkungan */}
            <div
              data-float
              data-drift="6"
              data-duration="3.6"
              className="absolute left-1/2 top-[4%] flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-amber-200 bg-white py-1.5 pl-1.5 pr-3.5 shadow-[0_12px_28px_-14px_rgba(245,158,11,0.4)]"
            >
              <span className="grid size-7 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#fde047,#f97316)] shadow-inner" />
              <span className="whitespace-nowrap text-[11px] font-bold text-ink">
                Orbit Belajar EduA
              </span>
            </div>

            {/* Planet-planet Tata Surya di sisi luar orbit (tidak menabrak teks) */}
            <PlanetNode
              className="left-[27%] top-[22%]"
              size="size-8"
              gradient="linear-gradient(135deg, #60a5fa, #142d88)"
              drift={9}
              duration={4.2}
            />

            <PlanetNode
              className="left-[75%] top-[19%]"
              size="size-9"
              gradient="linear-gradient(135deg, #fbbf24, #d97706)"
              ring
              drift={8}
              duration={4.5}
            />

            <PlanetNode
              className="left-[16%] top-[44%]"
              size="size-6"
              gradient="linear-gradient(135deg, #f87171, #e31e24)"
              drift={7}
              duration={3.7}
            />

            <div
              data-float
              data-drift="9"
              data-duration="4"
              className="absolute left-[68%] top-[11%] hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 shadow-[0_12px_28px_-18px_rgba(15,23,42,0.35)] md:flex"
            >
              <span className="grid size-5 place-items-center rounded-full bg-accent-soft text-accent">
                <Icon name="star" size={11} className="fill-accent" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-ink">4.9/5 Rating</span>
            </div>

            <FloatingAvatar
              src={tentang.gambarUrl || '/images/program-sma-utbk.jpg'}
              className="left-[36%] top-[13%]"
              size="size-10"
            />
            <FloatingAvatar
              src="/images/program-mahasiswa-umum.jpg"
              className="left-[86%] top-[46%]"
              size="size-10"
            />
            <FloatingAvatar
              src="/images/hero-bimbel.jpg"
              className="left-[11%] top-[64%]"
              size="size-10"
            />
          </div>

          {/* Konten utama dengan padding top aman di bawah orbit */}
          <div className="relative z-10 flex flex-col items-center pt-[clamp(210px,22vw,265px)] max-[760px]:pt-[145px]">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-white backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[#e31e24]" aria-hidden="true" />
              {tentang.eyebrow || 'Tentang EduA Indonesia'}
            </p>

            <div className="grid grid-cols-4 gap-x-[clamp(20px,4vw,52px)] gap-y-6 max-[760px]:grid-cols-2">
              {statsToRender.map((s) => (
                <Stat key={s.label} value={s.value} label={s.label} />
              ))}
            </div>

            <h2
              id="about-title"
              className="mt-8 max-w-[700px] text-center text-[clamp(28px,4.1vw,46px)] font-bold leading-[1.14] tracking-[-0.04em] text-balance text-white max-[640px]:mt-7"
            >
              {tentang.judul || (
                <>
                  Teman Belajar <span className="text-[#ffd66b]">Terpercaya</span> dari SD hingga Dunia Kerja
                </>
              )}
            </h2>

            <p className="mt-4 max-w-[650px] text-center text-[13px] leading-[1.75] text-white/85 max-[640px]:text-[12.5px]">
              {tentang.deskripsi ||
                'EduA Indonesia adalah lembaga bimbingan belajar yang menghadirkan tutor-tutor berpengalaman, komunikatif, dan sabar untuk mendampingi setiap proses belajar siswa.'}
            </p>
            {tentang.paragraf2 && (
              <p className="mt-2 max-w-[640px] text-center text-[12.5px] leading-[1.7] text-white/75">
                {tentang.paragraf2}
              </p>
            )}

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-2.5 max-[640px]:mt-7">
              {chips.map((label, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 rounded-[10px] border border-white/20 bg-white/10 px-3.5 py-2.5 text-[11.5px] font-semibold leading-[1.3] text-white backdrop-blur-md"
                >
                  <Icon
                    name={CHIP_ICONS[idx % CHIP_ICONS.length]}
                    size={14}
                    strokeWidth={2.1}
                    className="flex-none text-[#ffd66b]"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
