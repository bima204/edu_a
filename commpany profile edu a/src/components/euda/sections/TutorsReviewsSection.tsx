import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import ButtonLink from '../ui/ButtonLink'
import SectionHeading from '../ui/SectionHeading'

export interface PublicTutor {
  id: number
  nip: string
  nama_lengkap: string
  status_kepegawaian: string
  cabang_nama: string | null
  total_mengajar: number
}

export interface PublicReview {
  id: number
  rating: number
  komentar: string
  dibuat_pada: string
  nama_siswa: string
  jenjang_siswa: string
  nama_tutor: string
}

export interface ReviewStats {
  total: number
  average_rating: number
}

export default function TutorsReviewsSection({
  tutors,
  reviews,
  reviewStats,
}: {
  tutors: PublicTutor[]
  reviews: PublicReview[]
  reviewStats: ReviewStats
}) {
  return (
    <>
      {/* Tim Tutor Aktif (Sinkron dari EduA Management) */}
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
              eyebrow="Tim Pengajar"
              id="tutors-title"
              title={
                <>
                  Tutor Berpengalaman &amp; <span className="text-blue">Tersertifikasi</span>
                </>
              }
              description="Daftar pengajar aktif EduA yang siap mendampingi proses belajarmu dengan sabar dan terstruktur."
            />
            <ButtonLink to="/login" variant="primary" size="sm" className="mb-8">
              Portal &amp; Jadwal Tutor
              <Icon name="arrowUpRight" size={15} />
            </ButtonLink>
          </div>

          {tutors.length === 0 ? (
            <div
              data-reveal
              className="rounded-xl border border-dashed border-border-strong bg-white/80 p-8 text-center text-[13px] text-ink-muted"
            >
              Daftar tutor akan tampil otomatis saat terhubung ke EduA Management.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 max-[960px]:grid-cols-2 max-[560px]:grid-cols-1">
              {tutors.slice(0, 8).map((t) => {
                const initials = t.nama_lengkap
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase()

                return (
                  <article
                    key={t.id}
                    data-reveal
                    className="group rounded-[22px] border border-border bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-border hover:shadow-card"
                  >
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="grid size-11 place-items-center rounded-[14px] bg-[linear-gradient(150deg,#2f6bff,#142d88)] text-[13px] font-extrabold text-white shadow-[0_10px_20px_-10px_rgba(47,107,255,0.65)]">
                        {initials}
                      </span>
                      <span className="rounded-pill border border-blue-border bg-blue-soft px-2.5 py-1 text-[10px] font-bold capitalize text-blue-dark">
                        {t.status_kepegawaian.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="truncate text-[15px] font-bold tracking-[-0.02em] text-ink">
                      {t.nama_lengkap}
                    </h3>
                    <p className="mt-1 truncate text-[11.5px] text-ink-muted">
                      {t.cabang_nama || 'EduA Indonesia'} · {t.nip}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] font-semibold text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="calendar" size={13} className="text-blue" />
                        {t.total_mengajar} sesi mengajar
                      </span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Ulasan Siswa (Live dari EduA Management) */}
      <section
        className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[radial-gradient(55%_50%_at_85%_15%,rgba(251,191,36,0.11),transparent_65%),radial-gradient(45%_45%_at_15%_85%,rgba(227,30,36,0.06),transparent_65%),#ffffff] py-[clamp(60px,6.6vw,88px)]"
        id="ulasan"
        aria-labelledby="reviews-title"
      >
        <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
          <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              align="left"
              eyebrow="Ulasan Siswa"
              id="reviews-title"
              title={
                <>
                  Apa Kata <span className="text-blue">Siswa EduA</span>
                </>
              }
              description="Penilaian dan pengalaman belajar langsung dari siswa aktif EduA Indonesia."
            />

            {reviewStats.total > 0 && (
              <div className="mb-8 inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-2 shadow-xs">
                <Icon name="star" size={16} className="fill-amber-400 text-amber-500" />
                <span className="text-[14px] font-extrabold text-ink">
                  {reviewStats.average_rating.toFixed(1)}
                </span>
                <span className="text-[12px] text-ink-muted">
                  / 5.0 · {reviewStats.total} Ulasan
                </span>
              </div>
            )}
          </div>

          {reviews.length === 0 ? (
            <div
              data-reveal
              className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center text-[13px] text-ink-muted"
            >
              Belum ada ulasan siswa yang dipublikasikan. Siswa aktif dapat memberikan bintang &amp; ulasan langsung dari Portal Siswa.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 max-[960px]:grid-cols-2 max-[620px]:grid-cols-1">
              {reviews.slice(0, 6).map((rev) => (
                <article
                  key={rev.id}
                  data-reveal
                  className="flex flex-col justify-between gap-4 rounded-[22px] border border-border bg-surface p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-card"
                >
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icon
                          key={star}
                          name="star"
                          size={15}
                          className={
                            star <= rev.rating
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-200'
                          }
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-[13px] leading-[1.68] text-ink-soft">
                      "{rev.komentar}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3.5 text-[11.5px]">
                    <div>
                      <strong className="block font-bold text-ink">{rev.nama_siswa}</strong>
                      {rev.jenjang_siswa && (
                        <span className="text-[11px] text-ink-muted">{rev.jenjang_siswa}</span>
                      )}
                    </div>
                    {rev.nama_tutor && (
                      <span className="rounded-pill border border-border bg-white px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                        Tutor: {rev.nama_tutor}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
