import { CheckCircle2, Clock } from 'lucide-react'
import { useSite } from '@/services/siteContext'
import BentoGrid from '@/components/blocks/bento-grid'
import SectionHeading from '../ui/SectionHeading'

const FALLBACK_FASILITAS = [
  { id: 1, kategori: 'Tutor', judul: 'Certified Tutor & Capable', deskripsi: 'Certified Tutor dan Capable di bidangnya untuk mendampingi belajar secara efektif.' },
  { id: 2, kategori: 'Fasilitas', judul: 'Audio & Video Lengkap', deskripsi: 'Fasilitas Audio dan Video yang lengkap di setiap kelas untuk pembelajaran interaktif.' },
  { id: 3, kategori: 'Preschool', judul: 'Kindergarten Cambridge', deskripsi: 'Materi Kindergarten Cambridge khusus untuk jenjang Preschool.' },
  { id: 4, kategori: 'Children', judul: 'Kids Corner Pearson Australia', deskripsi: 'Materi Kids Corner Produksi Pearson Australia khusus untuk anak (Children).' },
  { id: 5, kategori: 'Teens & Adults', judul: 'CEFR Cambridge English', deskripsi: 'Materi CEFR Cambridge English berstandar internasional untuk Teens and Adults.' },
  { id: 6, kategori: 'Metode', judul: 'Fokus Percakapan (Conversation)', deskripsi: 'Kelas secara umum fokus di percakapan aktif agar siswa percaya diri berbicara.' },
  { id: 7, kategori: 'Sekolah', judul: 'Persiapan Mid & Final Test', deskripsi: 'Dibantu memahami materi sekolah untuk persiapan mid test dan final test.' },
  { id: 8, kategori: 'Gratis', judul: 'Free Screening & Konsultasi', deskripsi: 'Free Screening Class / pre-test dan konsultasi sebelum penempatan kelas.' },
  { id: 9, kategori: 'Private', judul: 'Bebas Request Jam & Materi', deskripsi: 'Bebas request jam belajar dan fokus materi khusus untuk private class.' },
  { id: 10, kategori: 'Matematika', judul: 'Materi Matematika Reguler & Privat', deskripsi: 'Untuk materi matematika reguler: sesuai materi sekolah; untuk privat: sesuai request.' },
]

export default function FeaturesSection() {
  const { data } = useSite()
  const { keunggulan } = data.settings
  const activeFitur = (data.fitur || []).filter((item) => item.status_aktif !== 0)
  const fasilitasList = activeFitur.length > 0 ? activeFitur : FALLBACK_FASILITAS

  return (
    <section
      id="fitur"
      aria-labelledby="features-title"
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] bg-white pt-[clamp(60px,6.6vw,88px)]"
    >
      <div className="mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <SectionHeading
          id="features-title"
          title={
            <>
              {keunggulan.judul}{' '}
              <span className="text-blue">{keunggulan.judulAksen}</span>
            </>
          }
          description={keunggulan.deskripsi}
        />
      </div>

      <BentoGrid />

      <div className="mx-auto mt-12 w-[min(1120px,calc(100%_-_48px))] pb-12 max-[640px]:w-[calc(100%_-_36px)]">
        <div className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#142d88]/10 px-3 py-1 text-xs font-semibold text-[#142d88]">
                Edu A Programs
              </span>
              <h3 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                10 Fasilitas &amp; Keunggulan Resmi Kelas Edu A
              </h3>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#142d88]/15 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs">
              <Clock className="h-4 w-4 text-[#e31e24]" />
              <span>Pilihan Jam Kelas: 13.00 · 14.30 · 16.00 · 18.30</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {fasilitasList.map((item, idx) => (
              <div
                key={item.id ?? idx}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#142d88] text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {item.kategori || 'EduA'}
                    </span>
                  </div>
                  <h4 className="mt-3 text-sm font-bold leading-snug text-slate-900">
                    {item.judul}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.deskripsi}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#142d88]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e31e24]" />
                  <span>Tersedia di Edu A</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
