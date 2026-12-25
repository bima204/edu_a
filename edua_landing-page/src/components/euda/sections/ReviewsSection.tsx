import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useSite } from '@/services/siteContext'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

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

export default function ReviewsSection() {
  const { data } = useSite()
  const { tutor_ulasan: copy } = data.settings
  const [remoteReviews, setRemoteReviews] = useState<PublicReview[]>([])
  const [remoteStats, setRemoteStats] = useState<ReviewStats>({
    total: 0,
    average_rating: 0,
  })
  const useLocal = copy.sumberDataUlasan !== 'management' && Array.isArray(data.reviews)

  useEffect(() => {
    if (useLocal) return
    api
      .get('/management/reviews')
      .then((res) => {
        if (Array.isArray(res.data?.reviews) && res.data.reviews.length > 0) {
          setRemoteReviews(res.data.reviews)
          setRemoteStats({
            total: Number(res.data?.total || res.data.reviews.length),
            average_rating: Number(res.data?.average_rating || 0),
          })
        } else if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          setRemoteReviews(data.reviews as PublicReview[])
          setRemoteStats(
            data.reviewStats || {
              total: data.reviews.length,
              average_rating: Number(
                (data.reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / data.reviews.length).toFixed(1)
              ),
            }
          )
        }
      })
      .catch(() => {
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          setRemoteReviews(data.reviews as PublicReview[])
          setRemoteStats(
            data.reviewStats || {
              total: data.reviews.length,
              average_rating: Number(
                (data.reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / data.reviews.length).toFixed(1)
              ),
            }
          )
        }
      })
  }, [useLocal, data.reviews, data.reviewStats])

  const reviews: PublicReview[] = useLocal ? (data.reviews as PublicReview[]) : remoteReviews
  const reviewStats: ReviewStats = useLocal
    ? data.reviewStats || {
        total: reviews.length,
        average_rating:
          reviews.length > 0
            ? Number((reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1))
            : 0,
      }
    : remoteStats

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[radial-gradient(55%_50%_at_85%_15%,rgba(251,191,36,0.11),transparent_65%),radial-gradient(45%_45%_at_15%_85%,rgba(227,30,36,0.06),transparent_65%),#ffffff] py-[clamp(60px,6.6vw,88px)]"
      id="ulasan"
      aria-labelledby="reviews-title"
    >
      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow={copy.ulasanEyebrow}
            id="reviews-title"
            title={
              <>
                {copy.ulasanJudul} <span className="text-blue">{copy.ulasanJudulAksen}</span>
              </>
            }
            description={copy.ulasanDeskripsi}
          />

          {reviewStats.total > 0 && (
            <div className="mb-8 inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-2 shadow-xs">
              <Icon name="star" size={16} className="fill-amber-400 text-amber-500" />
              <span className="text-[14px] font-extrabold text-ink">
                {reviewStats.average_rating.toFixed(1)}
              </span>
              <span className="text-[12px] text-ink-muted">
                {(copy.ratingSuffix || '').replace('{total}', String(reviewStats.total))}
              </span>
            </div>
          )}
        </div>

        {reviews.length === 0 ? (
          <div
            data-reveal
            className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center text-[13px] text-ink-muted"
          >
            {copy.ulasanKosongTeks}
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
                      {copy.tutorLabelPrefix} {rev.nama_tutor}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
