import { useId, useRef, useState } from 'react'
import { useSite } from '@/services/siteContext'
import { waLink } from '@/utils/links'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import PixelCard from '../ui/PixelCard'

export default function ProgramSection() {
  const { data } = useSite()
  const waNumber = data.settings.kontak.whatsapp || waNumber
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef([])
  const instanceId = useId().replace(/:/g, '')

  const panelId = `${instanceId}-program-panel`
  const activeSlug =
    activeIndex === 0
      ? 'sd-smp'
      : activeIndex === 1
        ? 'sma-utbk'
        : 'mahasiswa-umum'

  const selectTab = (index, moveFocus = false) => {
    const nextIndex = (index + 3) % 3
    setActiveIndex(nextIndex)

    if (moveFocus) {
      requestAnimationFrame(() => tabRefs.current[nextIndex]?.focus())
    }
  }

  const handleTabKeyDown = (event, index) => {
    let nextIndex = index

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % 3
        break
      case 'ArrowLeft':
        nextIndex = (index - 1 + 3) % 3
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = 2
        break
      default:
        return
    }

    event.preventDefault()
    selectTab(nextIndex, true)
  }

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-white py-[clamp(60px,6.6vw,88px)]"
      id="program"
      aria-labelledby={`${instanceId}-program-title`}
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div
          data-reveal
          className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-blue" />
              Program EduA Indonesia
            </p>

            <h2
              className="mt-4 text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.02] tracking-[-0.045em] text-ink"
              id={`${instanceId}-program-title`}
            >
              Pilih program
              <br />
              <span className="text-blue/40">sesuai jenjangmu.</span>
            </h2>
          </div>

          <p className="max-w-[300px] pb-1 text-[12px] leading-[1.7] text-ink-muted max-[860px]:max-w-[440px]">
            Dari pendampingan PR hingga persiapan UTBK dan keterampilan kerja —
            pilih kartu jenjang untuk melihat metode dan materinya.
          </p>
        </div>

        <div
          data-reveal
          className="mt-9 grid grid-cols-3 gap-3 max-[760px]:grid-cols-1"
          role="tablist"
          aria-label="Pilih jenjang program belajar"
        >
          {/* Tab 01 — SD & SMP */}
          <button
            ref={(element) => {
              tabRefs.current[0] = element
            }}
            id={`${instanceId}-program-tab-sd-smp`}
            type="button"
            role="tab"
            aria-selected={activeIndex === 0}
            aria-controls={panelId}
            tabIndex={activeIndex === 0 ? 0 : -1}
            onClick={() => selectTab(0)}
            onKeyDown={(event) => handleTabKeyDown(event, 0)}
            className={`group flex cursor-pointer items-center gap-3.5 rounded-[20px] border p-3 pr-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/20 max-[960px]:gap-2.5 max-[960px]:p-2.5 max-[960px]:pr-3 ${activeIndex === 0
              ? '-translate-y-0.5 border-blue/45 bg-white shadow-[0_20px_44px_-28px_rgba(24,64,150,0.55)] ring-1 ring-blue/15'
              : 'border-border bg-white/60 hover:-translate-y-0.5 hover:border-blue-border hover:bg-white'
              }`}
          >
            <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[14px] bg-surface-strong max-[960px]:size-[48px]">
              <img
                className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                src="/images/program-sd-smp.jpg"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>

            <span className="min-w-0 flex-1">
              <span
                className={`block text-[9px] font-extrabold uppercase tracking-[0.16em] max-[960px]:tracking-[0.12em] ${activeIndex === 0 ? 'text-blue' : 'text-ink-muted/70'
                  }`}
              >
                01 · Kelas 1–9
              </span>
              <span className="mt-1 block truncate text-[17px] font-semibold leading-tight tracking-[-0.02em] text-ink max-[960px]:text-[14.5px]">
                SD & SMP
              </span>
              <span
                className={`mt-2 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.14em] max-[960px]:tracking-[0.1em] ${activeIndex === 0
                  ? 'text-blue'
                  : 'text-ink-muted/60 group-hover:text-ink'
                  }`}
              >
                {activeIndex === 0 ? 'Sedang ditampilkan' : 'Lihat detail'}
                <Icon name={activeIndex === 0 ? 'check' : 'arrowRight'} size={11} />
              </span>
            </span>

            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300 max-[960px]:hidden ${activeIndex === 0
                ? 'bg-blue text-white'
                : 'bg-surface text-ink-muted group-hover:bg-ink group-hover:text-white'
                }`}
            >
              <Icon name={activeIndex === 0 ? 'check' : 'arrowUpRight'} size={13} />
            </span>
          </button>

          {/* Tab 02 — SMA & UTBK */}
          <button
            ref={(element) => {
              tabRefs.current[1] = element
            }}
            id={`${instanceId}-program-tab-sma-utbk`}
            type="button"
            role="tab"
            aria-selected={activeIndex === 1}
            aria-controls={panelId}
            tabIndex={activeIndex === 1 ? 0 : -1}
            onClick={() => selectTab(1)}
            onKeyDown={(event) => handleTabKeyDown(event, 1)}
            className={`group flex cursor-pointer items-center gap-3.5 rounded-[20px] border p-3 pr-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/20 max-[960px]:gap-2.5 max-[960px]:p-2.5 max-[960px]:pr-3 ${activeIndex === 1
              ? '-translate-y-0.5 border-blue/45 bg-white shadow-[0_20px_44px_-28px_rgba(24,64,150,0.55)] ring-1 ring-blue/15'
              : 'border-border bg-white/60 hover:-translate-y-0.5 hover:border-blue-border hover:bg-white'
              }`}
          >
            <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[14px] bg-surface-strong max-[960px]:size-[48px]">
              <img
                className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                src="/images/program-sma-utbk.jpg"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>

            <span className="min-w-0 flex-1">
              <span
                className={`block text-[9px] font-extrabold uppercase tracking-[0.16em] max-[960px]:tracking-[0.12em] ${activeIndex === 1 ? 'text-blue' : 'text-ink-muted/70'
                  }`}
              >
                02 · Kelas 10–12
              </span>
              <span className="mt-1 block truncate text-[17px] font-semibold leading-tight tracking-[-0.02em] text-ink max-[960px]:text-[14.5px]">
                SMA & UTBK
              </span>
              <span
                className={`mt-2 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.14em] max-[960px]:tracking-[0.1em] ${activeIndex === 1
                  ? 'text-blue'
                  : 'text-ink-muted/60 group-hover:text-ink'
                  }`}
              >
                {activeIndex === 1 ? 'Sedang ditampilkan' : 'Lihat detail'}
                <Icon name={activeIndex === 1 ? 'check' : 'arrowRight'} size={11} />
              </span>
            </span>

            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300 max-[960px]:hidden ${activeIndex === 1
                ? 'bg-blue text-white'
                : 'bg-surface text-ink-muted group-hover:bg-ink group-hover:text-white'
                }`}
            >
              <Icon name={activeIndex === 1 ? 'check' : 'arrowUpRight'} size={13} />
            </span>
          </button>

          {/* Tab 03 — Mahasiswa & Umum */}
          <button
            ref={(element) => {
              tabRefs.current[2] = element
            }}
            id={`${instanceId}-program-tab-mahasiswa-umum`}
            type="button"
            role="tab"
            aria-selected={activeIndex === 2}
            aria-controls={panelId}
            tabIndex={activeIndex === 2 ? 0 : -1}
            onClick={() => selectTab(2)}
            onKeyDown={(event) => handleTabKeyDown(event, 2)}
            className={`group flex cursor-pointer items-center gap-3.5 rounded-[20px] border p-3 pr-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/20 max-[960px]:gap-2.5 max-[960px]:p-2.5 max-[960px]:pr-3 ${activeIndex === 2
              ? '-translate-y-0.5 border-blue/45 bg-white shadow-[0_20px_44px_-28px_rgba(24,64,150,0.55)] ring-1 ring-blue/15'
              : 'border-border bg-white/60 hover:-translate-y-0.5 hover:border-blue-border hover:bg-white'
              }`}
          >
            <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[14px] bg-surface-strong max-[960px]:size-[48px]">
              <img
                className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                src="/images/program-mahasiswa-umum.jpg"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>

            <span className="min-w-0 flex-1">
              <span
                className={`block text-[9px] font-extrabold uppercase tracking-[0.16em] max-[960px]:tracking-[0.12em] ${activeIndex === 2 ? 'text-blue' : 'text-ink-muted/70'
                  }`}
              >
                03 · Kuliah & Karier
              </span>
              <span className="mt-1 block truncate text-[17px] font-semibold leading-tight tracking-[-0.02em] text-ink max-[960px]:text-[14.5px]">
                Mahasiswa & Umum
              </span>
              <span
                className={`mt-2 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.14em] max-[960px]:tracking-[0.1em] ${activeIndex === 2
                  ? 'text-blue'
                  : 'text-ink-muted/60 group-hover:text-ink'
                  }`}
              >
                {activeIndex === 2 ? 'Sedang ditampilkan' : 'Lihat detail'}
                <Icon name={activeIndex === 2 ? 'check' : 'arrowRight'} size={11} />
              </span>
            </span>

            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-300 max-[960px]:hidden ${activeIndex === 2
                ? 'bg-blue text-white'
                : 'bg-surface text-ink-muted group-hover:bg-ink group-hover:text-white'
                }`}
            >
              <Icon name={activeIndex === 2 ? 'check' : 'arrowUpRight'} size={13} />
            </span>
          </button>
        </div>

        <div data-reveal className="mt-6">
          <PixelCard
            theme="light"
            variant="blue"
            colors={['#bcd3ff', '#6a9bff', '#2f6bff']}
            gap={9}
            speed={16}
            pixelSize={2.2}
            shape="square"
            origin="pointer"
            revealDuration={700}
            spotlight={0.5}
            glow={0.4}
            glowColor="#2f6bff"
            opacity={0.55}
            fade={0.5}
            trigger="hover"
            radius={28}
            className="h-auto! w-full! p-2.5 max-[620px]:p-2"
          >
            <div
              className="w-full rounded-[22px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/20"
              id={panelId}
              role="tabpanel"
              aria-labelledby={`${instanceId}-program-tab-${activeSlug}`}
              tabIndex={0}
            >
              {activeIndex === 0 ? (
                <div
                  key="sd-smp"
                  className="animate-program-swap grid w-full select-text gap-7 rounded-[22px] border border-white/80 bg-white/95 p-6 shadow-[0_18px_44px_-34px_rgba(24,64,150,0.4)] max-[620px]:p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_272px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-blue-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                        <Icon name="bookOpen" size={11} strokeWidth={2.6} />
                        Program 01
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Kelas 1–6 SD
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Kelas 7–9 SMP
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Privat & kelompok
                      </span>
                    </div>

                    <h3 className="mt-4 text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.035em] text-ink">
                      Pendampingan Sekolah & PR
                    </h3>
                    <p className="mt-3 max-w-[560px] text-[13px] leading-[1.75] text-ink-muted">
                      Belajar ceria bersama tutor sabar, fokus memahami konsep
                      dasar, pendampingan PR harian, dan persiapan menghadapi
                      ulangan.
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="sparkles" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Belajar sambil bermain
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Konsep dasar dijelaskan lewat alat peraga,
                              permainan, dan cerita agar anak tetap antusias.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="bookOpen" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Pendampingan PR harian
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Tutor membimbing tugas sekolah langkah demi
                              langkah, bukan sekadar memberikan jawaban.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="target" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Latihan bertahap & kuis
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Soal disusun dari tingkat mudah ke sulit,
                              dilengkapi kuis singkat untuk mengukur pemahaman.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="users" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Laporan untuk orang tua
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Ringkasan progres belajar dikirim secara rutin
                              agar orang tua dapat memantau perkembangan.
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#eef1f7] pt-5">
                      <span className="mr-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Fokus materi
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Calistung
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Matematika
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        IPA
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Bahasa Inggris
                      </span>
                    </div>
                  </div>

                  <aside className="flex min-w-0 flex-col rounded-[18px] border border-border bg-surface p-2.5 sm:flex-row lg:flex-col">
                    <div className="relative shrink-0 overflow-hidden rounded-[14px] bg-surface-strong sm:w-[170px] lg:w-auto">
                      <img
                        className="aspect-[4/3] size-full object-cover object-top"
                        src="/images/program-sd-smp.jpg"
                        alt="Tutor EduA membimbing siswa berseragam SD dan SMP"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-[8px] bg-white/90 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-blue">
                        SD & SMP · 01
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4 sm:pl-4 sm:pr-3 lg:px-2.5">
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Mulai perjalananmu
                      </p>
                      <h4 className="mt-1.5 text-[18px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
                        Siap berkembang bersama EduA?
                      </h4>
                      <p className="mt-2 text-[11.5px] leading-[1.65] text-ink-muted">
                        Konsultasikan kebutuhan belajar dan temukan kelas yang
                        paling sesuai.
                      </p>

                      <div className="mt-5 space-y-2 sm:mt-auto sm:max-w-[340px] sm:pt-4 lg:mt-5 lg:max-w-none lg:pt-0">
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin mendaftar program SD & SMP. Boleh dibantu informasi kelas dan jadwalnya?',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Daftar SD & SMP melalui WhatsApp"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-blue px-4 py-3 text-[12.5px] font-bold text-white shadow-[0_14px_28px_-16px_rgba(47,107,255,0.9)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-blue-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/25 motion-reduce:transform-none"
                        >
                          Daftar SD & SMP
                          <Icon name="arrowUpRight" size={15} />
                        </a>
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin berkonsultasi tentang program belajar yang tersedia.',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-border bg-white px-4 py-2.5 text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:border-blue-border hover:text-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15"
                        >
                          <Icon name="whatsapp" size={14} />
                          Konsultasi program
                        </a>
                      </div>
                    </div>
                  </aside>
                </div>
              ) : null}

              {activeIndex === 1 ? (
                <div
                  key="sma-utbk"
                  className="animate-program-swap grid w-full select-text gap-7 rounded-[22px] border border-white/80 bg-white/95 p-6 shadow-[0_18px_44px_-34px_rgba(24,64,150,0.4)] max-[620px]:p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_272px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-blue-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                        <Icon name="graduationCap" size={11} strokeWidth={2.6} />
                        Program 02
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Kelas 10–12
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        UTBK / SNBT
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Tryout berkala
                      </span>
                    </div>

                    <h3 className="mt-4 text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.035em] text-ink">
                      Ujian Sekolah & Lolos PTN
                    </h3>
                    <p className="mt-3 max-w-[560px] text-[13px] leading-[1.75] text-ink-muted">
                      Pendalaman mata pelajaran sesuai jurusan, latihan soal
                      UTBK/SNBT berwaktu, dan strategi belajar terukur untuk
                      meraih kampus impian.
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="bookOpen" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Pendalaman mapel jurusan
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Matematika, Fisika, Kimia, Ekonomi, dan Bahasa
                              Inggris sesuai kebutuhan akademik.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="clock" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Tryout berwaktu
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Simulasi UTBK/SNBT dengan batas waktu terukur,
                              dilanjutkan pembahasan setiap soal.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="target" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Strategi pengerjaan soal
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Latihan menentukan prioritas soal, eliminasi
                              jawaban, dan manajemen waktu ujian.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="compass" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Konsultasi jurusan & PTN
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Pemetaan target kampus dan evaluasi peluang
                              berdasarkan hasil latihan dan tryout.
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#eef1f7] pt-5">
                      <span className="mr-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Fokus materi
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Matematika
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Fisika
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Kimia
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Ekonomi
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        UTBK
                      </span>
                    </div>
                  </div>

                  <aside className="flex min-w-0 flex-col rounded-[18px] border border-border bg-surface p-2.5 sm:flex-row lg:flex-col">
                    <div className="relative shrink-0 overflow-hidden rounded-[14px] bg-surface-strong sm:w-[170px] lg:w-auto">
                      <img
                        className="aspect-[4/3] size-full object-cover object-top"
                        src="/images/program-sma-utbk.jpg"
                        alt="Tutor EduA mengajar siswa SMA di depan papan tulis"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-[8px] bg-white/90 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-blue">
                        SMA & UTBK · 02
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4 sm:pl-4 sm:pr-3 lg:px-2.5">
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Mulai perjalananmu
                      </p>
                      <h4 className="mt-1.5 text-[18px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
                        Siap berkembang bersama EduA?
                      </h4>
                      <p className="mt-2 text-[11.5px] leading-[1.65] text-ink-muted">
                        Konsultasikan kebutuhan belajar dan temukan kelas yang
                        paling sesuai.
                      </p>

                      <div className="mt-5 space-y-2 sm:mt-auto sm:max-w-[340px] sm:pt-4 lg:mt-5 lg:max-w-none lg:pt-0">
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin mendaftar program SMA & UTBK. Boleh dibantu informasi kelas dan jadwalnya?',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Daftar SMA & UTBK melalui WhatsApp"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-blue px-4 py-3 text-[12.5px] font-bold text-white shadow-[0_14px_28px_-16px_rgba(47,107,255,0.9)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-blue-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/25 motion-reduce:transform-none"
                        >
                          Daftar SMA & UTBK
                          <Icon name="arrowUpRight" size={15} />
                        </a>
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin berkonsultasi tentang program belajar yang tersedia.',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-border bg-white px-4 py-2.5 text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:border-blue-border hover:text-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15"
                        >
                          <Icon name="whatsapp" size={14} />
                          Konsultasi program
                        </a>
                      </div>
                    </div>
                  </aside>
                </div>
              ) : null}

              {activeIndex === 2 ? (
                <div
                  key="mahasiswa-umum"
                  className="animate-program-swap grid w-full select-text gap-7 rounded-[22px] border border-white/80 bg-white/95 p-6 shadow-[0_18px_44px_-34px_rgba(24,64,150,0.4)] max-[620px]:p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_272px]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-blue-soft px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-blue">
                        <Icon name="briefcase" size={11} strokeWidth={2.6} />
                        Program 03
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Mahasiswa
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Karyawan & umum
                      </span>
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                        Online / tatap muka
                      </span>
                    </div>

                    <h3 className="mt-4 text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.1] tracking-[-0.035em] text-ink">
                      Kuliah, Bahasa & Karier
                    </h3>
                    <p className="mt-3 max-w-[560px] text-[13px] leading-[1.75] text-ink-muted">
                      Mentoring fleksibel untuk mahasiswa, karyawan, dan
                      masyarakat umum yang ingin menguasai mata kuliah maupun
                      keterampilan profesional.
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="users" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Mentoring 1-on-1
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Materi disusun sesuai kebutuhan, mulai dari mata
                              kuliah, tugas akhir, hingga keterampilan kerja.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="laptop" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Praktik langsung
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Belajar melalui studi kasus nyata seperti Excel,
                              analisis data, presentasi, dan business writing.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="award" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Persiapan tes & sertifikasi
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Latihan TOEFL/IELTS, CPNS/BUMN, hingga simulasi
                              wawancara kerja.
                            </p>
                          </div>
                        </div>
                      </article>

                      <article className="rounded-[16px] border border-border bg-[#fbfcff] p-4 transition-colors duration-200 hover:border-blue-border">
                        <div className="flex items-start gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-blue-soft text-blue">
                            <Icon name="calendar" size={16} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-bold leading-[1.35] tracking-[-0.01em] text-ink">
                              Jadwal fleksibel
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.6] text-ink-muted">
                              Pilih kelas sore, malam, atau akhir pekan, secara
                              online maupun tatap muka.
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-[#eef1f7] pt-5">
                      <span className="mr-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Fokus materi
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        TOEFL
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Excel
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        CPNS
                      </span>
                      <span className="rounded-pill bg-surface px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Public Speaking
                      </span>
                    </div>
                  </div>

                  <aside className="flex min-w-0 flex-col rounded-[18px] border border-border bg-surface p-2.5 sm:flex-row lg:flex-col">
                    <div className="relative shrink-0 overflow-hidden rounded-[14px] bg-surface-strong sm:w-[170px] lg:w-auto">
                      <img
                        className="aspect-[4/3] size-full object-cover object-top"
                        src="/images/program-mahasiswa-umum.jpg"
                        alt="Tutor EduA berdiskusi dengan mahasiswa dan pegawai"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-[8px] bg-white/90 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-blue">
                        Mahasiswa & Umum · 03
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4 sm:pl-4 sm:pr-3 lg:px-2.5">
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/70">
                        Mulai perjalananmu
                      </p>
                      <h4 className="mt-1.5 text-[18px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
                        Siap berkembang bersama EduA?
                      </h4>
                      <p className="mt-2 text-[11.5px] leading-[1.65] text-ink-muted">
                        Konsultasikan kebutuhan belajar dan temukan kelas yang
                        paling sesuai.
                      </p>

                      <div className="mt-5 space-y-2 sm:mt-auto sm:max-w-[340px] sm:pt-4 lg:mt-5 lg:max-w-none lg:pt-0">
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin mendaftar program Kuliah & Umum. Boleh dibantu informasi kelas dan jadwalnya?',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Daftar Kuliah & Umum melalui WhatsApp"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-blue px-4 py-3 text-[12.5px] font-bold text-white shadow-[0_14px_28px_-16px_rgba(47,107,255,0.9)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-blue-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/25 motion-reduce:transform-none"
                        >
                          Daftar Kuliah & Umum
                          <Icon name="arrowUpRight" size={15} />
                        </a>
                        <a
                          href={waLink(
                            waNumber,
                            'Halo EduA Indonesia, saya ingin berkonsultasi tentang program belajar yang tersedia.',
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-border bg-white px-4 py-2.5 text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:border-blue-border hover:text-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/15"
                        >
                          <Icon name="whatsapp" size={14} />
                          Konsultasi program
                        </a>
                      </div>
                    </div>
                  </aside>
                </div>
              ) : null}
            </div>
          </PixelCard>
        </div>
      </div>
    </section>
  )
}

