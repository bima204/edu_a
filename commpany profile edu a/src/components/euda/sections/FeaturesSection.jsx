import { useState } from 'react'
import { useSite } from '@/services/siteContext'
import { waLink } from '@/utils/links'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

export default function FeaturesSection() {
  const { data } = useSite()
  const waNumber = data.settings.kontak.whatsapp || '6281234567890'
  const cmsFeatures = data.fitur || []
  const [filter, setFilter] = useState('semua')
  const [sortAsc, setSortAsc] = useState(true)

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[linear-gradient(180deg,#eef3fc_0%,#e4ecfa_100%)] py-[clamp(60px,6.6vw,88px)]"
      id="fitur"
      aria-labelledby="features-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <SectionHeading
          eyebrow="Keunggulan EduA"
          id="features-title"
          title={
            <>
              Lengkap untuk{' '}
              <span className="text-blue">Semua Kebutuhan</span>
            </>
          }
          description="Dari pendampingan PR hingga persiapan UTBK dan keterampilan kerja, semua jenjang tersedia dengan tutor yang tepat."
        />

        <div className="grid grid-cols-12 gap-4 max-[960px]:grid-cols-1 max-[960px]:gap-3">
          {/* Bento 31 — chip die dengan denyut di sepanjang jalurnya */}
          <article
            data-reveal
            className="relative col-span-7 flex flex-col overflow-hidden rounded-[26px] border border-border bg-[linear-gradient(155deg,#ffffff_0%,#f6faff_50%,#e9f1ff_100%)] p-6 shadow-[0_30px_64px_-50px_rgba(24,64,150,0.6)] max-[960px]:col-span-full max-[620px]:p-5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-[220px] rounded-full bg-[radial-gradient(circle,rgba(47,107,255,0.16),transparent_68%)]"
            />

            <div className="relative">
              <p className="inline-flex items-center gap-1.5 rounded-pill border border-blue-border bg-white/80 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                <Icon name="target" size={11} strokeWidth={2.6} />
                Kurikulum terpetakan
              </p>
              <h3 className="mt-3 text-[clamp(18px,2vw,21px)] font-bold leading-[1.25] tracking-[-0.03em] text-ink">
                Satu sistem untuk enam jenjang
              </h3>
              <p className="mt-2 max-w-[360px] text-[12.5px] leading-[1.65] text-ink-muted">
                Materi, target nilai, dan evaluasi setiap jenjang tersusun dalam
                satu peta belajar — dari Calistung sampai persiapan CPNS.
              </p>
            </div>

            <svg
              aria-hidden="true"
              className="relative mt-3 h-auto w-full"
              viewBox="0 0 520 230"
              fill="none"
            >
              <defs>
                <linearGradient id="bento-chip-die" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3f7bff" />
                  <stop offset="55%" stopColor="#1d4ed8" />
                  <stop offset="100%" stopColor="#142d88" />
                </linearGradient>
                <radialGradient id="bento-chip-shadow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2f6bff" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#2f6bff" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse
                cx="260"
                cy="196"
                rx="152"
                ry="20"
                fill="url(#bento-chip-shadow)"
              />

              <g stroke="#d6e5ff" strokeWidth="1.6" strokeLinecap="square">
                <path d="M196 78H120V64H52" />
                <path d="M196 116H52" />
                <path d="M196 154H120V168H52" />
                <path d="M324 78H400V64H468" />
                <path d="M324 116H468" />
                <path d="M324 154H400V168H468" />
              </g>

              <g
                stroke="#2f6bff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="9 91"
              >
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M196 78H120V64H52"
                />
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M196 116H52"
                  style={{ animationDelay: '0.55s' }}
                />
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M196 154H120V168H52"
                  style={{ animationDelay: '1.1s' }}
                />
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M324 78H400V64H468"
                  style={{ animationDelay: '1.65s' }}
                />
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M324 116H468"
                  style={{ animationDelay: '2.2s' }}
                />
                <path
                  className="animate-bento-trace"
                  pathLength="100"
                  d="M324 154H400V168H468"
                  style={{ animationDelay: '2.75s' }}
                />
              </g>

              <g fill="#ffffff" stroke="#b9d3ff" strokeWidth="1.6">
                <circle cx="52" cy="64" r="4" />
                <circle cx="52" cy="116" r="4" />
                <circle cx="52" cy="168" r="4" />
                <circle cx="468" cy="64" r="4" />
                <circle cx="468" cy="116" r="4" />
                <circle cx="468" cy="168" r="4" />
              </g>

              <g
                fill="#7a869c"
                fontSize="11.5"
                fontWeight="700"
                letterSpacing="0.06em"
                className="max-[620px]:hidden"
              >
                <text x="52" y="54">
                  SD
                </text>
                <text x="52" y="106">
                  SMP
                </text>
                <text x="52" y="158">
                  SMA
                </text>
                <text x="468" y="54" textAnchor="end">
                  UTBK
                </text>
                <text x="468" y="106" textAnchor="end">
                  KULIAH
                </text>
                <text x="468" y="158" textAnchor="end">
                  UMUM
                </text>
              </g>

              <rect
                className="animate-bento-glow"
                x="186"
                y="48"
                width="148"
                height="130"
                rx="26"
                stroke="#2f6bff"
                strokeOpacity="0.3"
                strokeWidth="1.5"
              />

              <rect
                x="196"
                y="58"
                width="128"
                height="110"
                rx="18"
                fill="url(#bento-chip-die)"
              />
              <rect
                x="196"
                y="58"
                width="128"
                height="110"
                rx="18"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="1"
              />
              <rect
                x="210"
                y="72"
                width="100"
                height="82"
                rx="12"
                stroke="rgba(255,255,255,0.24)"
                strokeDasharray="4 5"
              />

              <g fill="#a7c6ff">
                <rect x="190" y="74" width="6" height="8" rx="2" />
                <rect x="190" y="112" width="6" height="8" rx="2" />
                <rect x="190" y="150" width="6" height="8" rx="2" />
                <rect x="324" y="74" width="6" height="8" rx="2" />
                <rect x="324" y="112" width="6" height="8" rx="2" />
                <rect x="324" y="150" width="6" height="8" rx="2" />
              </g>

              <text
                x="260"
                y="110"
                fill="#ffffff"
                fontSize="23"
                fontWeight="800"
                textAnchor="middle"
                letterSpacing="-0.5"
              >
                EduA
              </text>
              <text
                x="260"
                y="128"
                fill="rgba(255,255,255,0.72)"
                fontSize="7"
                fontWeight="700"
                textAnchor="middle"
                letterSpacing="1.8"
              >
                SISTEM BELAJAR
              </text>
            </svg>
          </article>

          {/* Bento 22 — pekan kelas dengan slot yang terisi */}
          <article
            data-reveal
            className="relative col-span-5 flex flex-col overflow-hidden rounded-[26px] border border-border bg-white p-6 shadow-soft max-[960px]:col-span-full max-[620px]:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-pill border border-blue-border bg-blue-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                  <Icon name="calendar" size={11} strokeWidth={2.6} />
                  Jadwal mingguan
                </p>
                <h3 className="mt-3 text-[clamp(18px,2vw,21px)] font-bold leading-[1.25] tracking-[-0.03em] text-ink">
                  Slot yang menyesuaikan
                </h3>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-green/20 bg-green/10 px-2 py-[5px] text-[9px] font-extrabold uppercase tracking-[0.06em] text-green">
                <span className="size-1.5 animate-pulse rounded-full bg-green" />
                Tersedia
              </span>
            </div>

            <div className="mt-4 flex-1 rounded-[18px] border border-border bg-surface/70 p-3">
              <div className="grid h-full grid-cols-[34px_repeat(5,minmax(0,1fr))] grid-rows-[16px_repeat(4,minmax(30px,1fr))] gap-x-1.5 gap-y-1">
                <span className="col-start-2 row-start-1 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-muted">
                  Sen
                </span>
                <span className="col-start-3 row-start-1 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-muted">
                  Sel
                </span>
                <span className="col-start-4 row-start-1 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-muted">
                  Rab
                </span>
                <span className="col-start-5 row-start-1 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-muted">
                  Kam
                </span>
                <span className="col-start-6 row-start-1 text-center text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-muted">
                  Jum
                </span>

                <span className="col-start-1 row-start-2 self-center text-[8.5px] font-bold text-ink-muted">
                  15.00
                </span>
                <span className="col-start-1 row-start-3 self-center text-[8.5px] font-bold text-ink-muted">
                  16.30
                </span>
                <span className="col-start-1 row-start-4 self-center text-[8.5px] font-bold text-ink-muted">
                  18.00
                </span>
                <span className="col-start-1 row-start-5 self-center text-[8.5px] font-bold text-ink-muted">
                  19.30
                </span>

                <span className="col-start-2 row-start-2 flex h-[34px] min-w-0 items-center justify-center truncate max-[720px]:h-[28px] rounded-[8px] border border-blue-border bg-white px-1 text-[8.5px] font-bold leading-none text-blue shadow-[0_6px_14px_-11px_rgba(24,64,150,0.7)] transition-transform duration-200 hover:-translate-y-px">
                  SD & MI
                </span>
                <span className="col-start-4 row-start-2 flex h-[34px] min-w-0 items-center justify-center truncate max-[720px]:h-[28px] rounded-[8px] border border-border bg-white px-1 text-[8.5px] font-bold leading-none text-ink-soft transition-transform duration-200 hover:-translate-y-px">
                  Kuliah
                </span>
                <span className="col-start-6 row-start-3 flex h-[34px] min-w-0 items-center justify-center truncate max-[720px]:h-[28px] rounded-[8px] border border-border bg-white px-1 text-[8.5px] font-bold leading-none text-ink-soft transition-transform duration-200 hover:-translate-y-px">
                  SMP
                </span>
                <span className="col-start-3 row-start-4 flex h-[34px] min-w-0 items-center justify-center truncate max-[720px]:h-[28px] rounded-[8px] bg-[linear-gradient(150deg,#3f7bff,#1d4ed8)] px-1 text-[8.5px] font-bold leading-none text-white shadow-[0_10px_20px_-12px_rgba(29,78,216,0.95)] transition-transform duration-200 hover:-translate-y-px">
                  SMA
                </span>
                <span className="col-start-5 row-start-5 flex h-[34px] min-w-0 items-center justify-center truncate max-[720px]:h-[28px] rounded-[8px] border border-green/20 bg-green/10 px-1 text-[8.5px] font-bold leading-none text-green transition-transform duration-200 hover:-translate-y-px">
                  Online
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] font-semibold text-ink-soft">
                Senin–Sabtu · 08.00–20.00 WIB
              </p>
              <p className="text-[10px] font-bold text-blue">
                Privat · Grup · Online
              </p>
            </div>
          </article>

          {/* Bento 30 — tabel yang memfilter dan mengurutkan langsung */}
          <article
            data-reveal
            className="relative col-span-12 overflow-hidden rounded-[26px] border border-border bg-white p-6 shadow-soft max-[960px]:col-span-full max-[620px]:p-5"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-pill border border-blue-border bg-blue-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                  <Icon name="barChart" size={11} strokeWidth={2.6} />
                  Katalog program
                </p>
                <h3 className="mt-3 text-[clamp(18px,2vw,21px)] font-bold leading-[1.25] tracking-[-0.03em] text-ink">
                  Temukan kelas yang paling pas
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="flex items-center gap-1 overflow-x-auto rounded-pill border border-border bg-surface p-[4px] max-[720px]:w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  role="group"
                  aria-label="Filter jenjang program"
                >
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'semua'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'semua'}
                    onClick={() => setFilter('semua')}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'sd'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'sd'}
                    onClick={() => setFilter('sd')}
                  >
                    SD
                  </button>
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'smp'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'smp'}
                    onClick={() => setFilter('smp')}
                  >
                    SMP
                  </button>
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'sma'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'sma'}
                    onClick={() => setFilter('sma')}
                  >
                    SMA
                  </button>
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'kuliah'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'kuliah'}
                    onClick={() => setFilter('kuliah')}
                  >
                    Kuliah
                  </button>
                  <button
                    type="button"
                    className={`cursor-pointer rounded-pill border-none px-3 py-[6px] text-[10.5px] font-bold transition-[background-color,color,box-shadow] duration-200 ${filter === 'umum'
                      ? 'bg-white text-blue shadow-[0_8px_18px_-14px_rgba(24,64,150,0.8)]'
                      : 'bg-transparent text-ink-soft hover:text-blue'
                      }`}
                    aria-pressed={filter === 'umum'}
                    onClick={() => setFilter('umum')}
                  >
                    Umum
                  </button>
                </div>

                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-border bg-white px-3 py-[7px] text-[10.5px] font-bold text-ink-soft transition-colors duration-200 hover:border-blue-border hover:text-blue"
                  aria-label={`Urutkan jenjang ${sortAsc ? 'menaik' : 'menurun'}`}
                  onClick={() => setSortAsc((value) => !value)}
                >
                  Jenjang
                  <Icon
                    name="arrowRight"
                    size={13}
                    className={`transition-transform duration-200 ${sortAsc ? '-rotate-90' : 'rotate-90'}`}
                  />
                </button>

                <span className="rounded-pill bg-surface px-2.5 py-[6px] text-[10px] font-extrabold text-ink-muted">
                  {filter === 'semua' ? 5 : 1} program
                </span>
              </div>
            </div>

            <div
              className="mt-4 flex flex-col"
              role="table"
              aria-label="Katalog program EduA Indonesia"
            >
              <div
                className="grid grid-cols-[minmax(0,1fr)_96px_132px] gap-4 px-3 pb-2 text-[9.5px] font-extrabold uppercase tracking-[0.09em] text-ink-muted max-[720px]:hidden"
                role="row"
              >
                <span role="columnheader">Program</span>
                <span role="columnheader">Jenjang</span>
                <span role="columnheader">Format</span>
              </div>

              <div
                className="group grid grid-cols-[minmax(0,1fr)_96px_132px] items-center gap-4 rounded-[16px] border-t border-border px-3 py-3.5 transition-colors duration-200 hover:bg-blue-soft/60 max-[720px]:grid-cols-1"
                role="row"
                style={{
                  order: sortAsc ? 1 : -1,
                  display:
                    filter === 'semua' || filter === 'sd' ? undefined : 'none',
                }}
              >
                <div className="flex min-w-0 items-center gap-3" role="cell">
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--feature-color)_11%,white)] text-[var(--feature-color)]"
                    style={{ '--feature-color': '#e31e24' }}
                  >
                    <Icon name="bookOpen" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-[1.3] tracking-[-0.015em] text-ink">
                      Bimbel SD & MI
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-[1.55] text-ink-muted">
                      Pendampingan PR, Calistung, Matematika, IPA, dan Bahasa
                      Inggris dengan metode bermain sambil belajar.
                    </p>
                  </div>
                </div>
                <div className="max-[720px]:pl-12" role="cell">
                  <span className="inline-flex rounded-pill border border-[color-mix(in_srgb,var(--feature-color)_20%,white)] bg-[color-mix(in_srgb,var(--feature-color)_7%,white)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[var(--feature-color)]" style={{ '--feature-color': '#e31e24' }}>
                    SD
                  </span>
                </div>
                <div
                  className="text-[11.5px] font-semibold text-ink-soft max-[720px]:hidden"
                  role="cell"
                >
                  Privat · Grup
                </div>
              </div>

              <div
                className="group grid grid-cols-[minmax(0,1fr)_96px_132px] items-center gap-4 rounded-[16px] border-t border-border px-3 py-3.5 transition-colors duration-200 hover:bg-blue-soft/60 max-[720px]:grid-cols-1"
                role="row"
                style={{
                  order: sortAsc ? 2 : -2,
                  display:
                    filter === 'semua' || filter === 'smp' ? undefined : 'none',
                }}
              >
                <div className="flex min-w-0 items-center gap-3" role="cell">
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--feature-color)_11%,white)] text-[var(--feature-color)]"
                    style={{ '--feature-color': '#2f6bff' }}
                  >
                    <Icon name="graduationCap" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-[1.3] tracking-[-0.015em] text-ink">
                      Bimbel SMP & MTs
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-[1.55] text-ink-muted">
                      Penguatan konsep mata pelajaran inti, persiapan ulangan
                      harian, PTS/PAS, dan bimbingan masuk SMA favorit.
                    </p>
                  </div>
                </div>
                <div className="max-[720px]:pl-12" role="cell">
                  <span className="inline-flex rounded-pill border border-[color-mix(in_srgb,var(--feature-color)_20%,white)] bg-[color-mix(in_srgb,var(--feature-color)_7%,white)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[var(--feature-color)]" style={{ '--feature-color': '#2f6bff' }}>
                    SMP
                  </span>
                </div>
                <div
                  className="text-[11.5px] font-semibold text-ink-soft max-[720px]:hidden"
                  role="cell"
                >
                  Privat · Grup
                </div>
              </div>

              <div
                className="group grid grid-cols-[minmax(0,1fr)_96px_132px] items-center gap-4 rounded-[16px] border-t border-border px-3 py-3.5 transition-colors duration-200 hover:bg-blue-soft/60 max-[720px]:grid-cols-1"
                role="row"
                style={{
                  order: sortAsc ? 3 : -3,
                  display:
                    filter === 'semua' || filter === 'sma' ? undefined : 'none',
                }}
              >
                <div className="flex min-w-0 items-center gap-3" role="cell">
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--feature-color)_11%,white)] text-[var(--feature-color)]"
                    style={{ '--feature-color': '#1d4ed8' }}
                  >
                    <Icon name="award" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-[1.3] tracking-[-0.015em] text-ink">
                      Bimbel SMA, SMK & UTBK
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-[1.55] text-ink-muted">
                      Pendalaman Matematika, Fisika, Kimia, Ekonomi, Bahasa
                      Inggris, plus tryout dan strategi lolos PTN.
                    </p>
                  </div>
                </div>
                <div className="max-[720px]:pl-12" role="cell">
                  <span className="inline-flex rounded-pill border border-[color-mix(in_srgb,var(--feature-color)_20%,white)] bg-[color-mix(in_srgb,var(--feature-color)_7%,white)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[var(--feature-color)]" style={{ '--feature-color': '#1d4ed8' }}>
                    SMA
                  </span>
                </div>
                <div
                  className="text-[11.5px] font-semibold text-ink-soft max-[720px]:hidden"
                  role="cell"
                >
                  Privat · Grup · Online
                </div>
              </div>

              <div
                className="group grid grid-cols-[minmax(0,1fr)_96px_132px] items-center gap-4 rounded-[16px] border-t border-border px-3 py-3.5 transition-colors duration-200 hover:bg-blue-soft/60 max-[720px]:grid-cols-1"
                role="row"
                style={{
                  order: sortAsc ? 4 : -4,
                  display:
                    filter === 'semua' || filter === 'kuliah'
                      ? undefined
                      : 'none',
                }}
              >
                <div className="flex min-w-0 items-center gap-3" role="cell">
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--feature-color)_11%,white)] text-[var(--feature-color)]"
                    style={{ '--feature-color': '#059669' }}
                  >
                    <Icon name="sparkles" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-[1.3] tracking-[-0.015em] text-ink">
                      Bimbingan Mahasiswa
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-[1.55] text-ink-muted">
                      Pendampingan mata kuliah jurusan, statistik, kalkulus,
                      persiapan TOEFL/IELTS, hingga konsultasi tugas akhir.
                    </p>
                  </div>
                </div>
                <div className="max-[720px]:pl-12" role="cell">
                  <span className="inline-flex rounded-pill border border-[color-mix(in_srgb,var(--feature-color)_20%,white)] bg-[color-mix(in_srgb,var(--feature-color)_7%,white)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[var(--feature-color)]" style={{ '--feature-color': '#059669' }}>
                    Kuliah
                  </span>
                </div>
                <div
                  className="text-[11.5px] font-semibold text-ink-soft max-[720px]:hidden"
                  role="cell"
                >
                  Privat · Online
                </div>
              </div>

              <div
                className="group grid grid-cols-[minmax(0,1fr)_96px_132px] items-center gap-4 rounded-[16px] border-t border-border px-3 py-3.5 transition-colors duration-200 hover:bg-blue-soft/60 max-[720px]:grid-cols-1"
                role="row"
                style={{
                  order: sortAsc ? 5 : -5,
                  display:
                    filter === 'semua' || filter === 'umum'
                      ? undefined
                      : 'none',
                }}
              >
                <div className="flex min-w-0 items-center gap-3" role="cell">
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--feature-color)_11%,white)] text-[var(--feature-color)]"
                    style={{ '--feature-color': '#142d88' }}
                  >
                    <Icon name="users" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold leading-[1.3] tracking-[-0.015em] text-ink">
                      Kelas Umum & Pegawai
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-[1.55] text-ink-muted">
                      Bahasa Inggris kerja, Excel & perkantoran, serta persiapan
                      tes CPNS/BUMN untuk karyawan dan masyarakat umum.
                    </p>
                  </div>
                </div>
                <div className="max-[720px]:pl-12" role="cell">
                  <span className="inline-flex rounded-pill border border-[color-mix(in_srgb,var(--feature-color)_20%,white)] bg-[color-mix(in_srgb,var(--feature-color)_7%,white)] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[var(--feature-color)]" style={{ '--feature-color': '#142d88' }}>
                    Umum
                  </span>
                </div>
                <div
                  className="text-[11.5px] font-semibold text-ink-soft max-[720px]:hidden"
                  role="cell"
                >
                  Grup · Online
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[16px] border border-blue-border bg-blue-soft/70 px-4 py-3">
              <p className="max-w-[620px] text-[11.5px] font-medium leading-[1.6] text-ink-soft">
                <strong className="font-bold text-ink">
                  Privat & online fleksibel.
                </strong>{' '}
                Belajar 1-on-1 di rumah, kelompok kecil di cabang, atau kelas
                online interaktif sesuai jadwalmu.
              </p>
              <a
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-blue transition-colors duration-200 hover:text-blue-dark"
                href={waLink(
                  waNumber,
                  'Halo EduA Indonesia, saya ingin menanyakan jadwal dan format kelas yang tersedia.',
                )}
                target="_blank"
                rel="noreferrer"
              >
                Tanya jadwal
                <Icon name="arrowUpRight" size={14} />
              </a>
            </div>
          </article>
        </div>

        {cmsFeatures.length > 0 && (
          <div data-reveal className="mt-6 grid grid-cols-3 gap-4 max-[960px]:grid-cols-2 max-[620px]:grid-cols-1">
            {cmsFeatures.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-[22px] border border-border bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-border hover:shadow-card"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-pill border border-accent/20 bg-accent-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-accent-dark">
                    <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                    {item.kategori || 'Keunggulan'}
                  </span>
                  <h3 className="mt-3 text-[16px] font-bold tracking-[-0.02em] text-ink">
                    {item.judul}
                  </h3>
                  <p className="mt-1.5 text-[12px] leading-[1.6] text-ink-muted">
                    {item.deskripsi}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
