import { useSite } from '@/services/siteContext'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

const DEFAULT_MISI = [
  'Menghadirkan tutor berkualitas yang mengajar dengan sabar, menyenangkan, dan mudah dipahami.',
  'Menyediakan program belajar terstruktur untuk jenjang SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai.',
  'Memberikan fleksibilitas waktu, tempat, dan metode belajar sesuai kebutuhan setiap peserta.',
  'Mendampingi peningkatan nilai rapor, kelulusan ujian, UTBK/SNBT, dan kompetensi kerja secara nyata.',
]

export default function VisiMisiSection() {
  const { data } = useSite()
  const { visi_misi } = data.settings

  const misiItems = visi_misi.misiList && visi_misi.misiList.length > 0 ? visi_misi.misiList : DEFAULT_MISI

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-[radial-gradient(50%_50%_at_10%_10%,rgba(245,158,11,0.08),transparent_65%),#fcfaf5] py-[clamp(60px,6.6vw,88px)]"
      id="visi-misi"
      aria-labelledby="visi-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto w-[min(1120px,calc(100%_-_48px))] max-[640px]:w-[calc(100%_-_36px)]">
        <SectionHeading
          eyebrow={visi_misi.eyebrow || 'Visi & Misi'}
          id="visi-title"
          title={
            visi_misi.judulSection || (
              <>
                Komitmen Kami untuk <span className="text-blue">Masa Depan Pelajar</span> Indonesia
              </>
            )
          }
        />

        <div className="mx-auto grid max-w-[1000px] grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[18px] max-[880px]:grid-cols-1">
          <article
            data-reveal
            className="relative flex flex-col overflow-hidden rounded-xl bg-panel p-[clamp(26px,3.4vw,36px)] text-white shadow-card after:pointer-events-none after:absolute after:-right-[60px] after:-top-[70px] after:size-[190px] after:rounded-full after:bg-white/[0.09] after:content-['']"
          >
            {/* Watermark Kompas Navigasi */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-10 size-48 text-white/[0.08]"
              viewBox="0 0 120 120"
              fill="none"
            >
              <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="1.2" />
              <path d="M60 10L67 53L110 60L67 67L60 110L53 67L10 60L53 53L60 10Z" fill="currentColor" />
            </svg>
            <span className="mb-5 grid size-[46px] place-items-center rounded-[14px] border border-white/[0.26] bg-white/[0.14]">
              <Icon name="target" size={24} />
            </span>
            <h3 className="mb-[10px] text-[19px] font-bold tracking-[-0.02em]">
              {visi_misi.visiJudul || 'Visi Kami'}
            </h3>
            <p className="mb-[26px] text-[13.5px] leading-[1.72] text-white/[0.86]">
              {visi_misi.visiIsi ||
                'Menjadi bimbingan belajar pilihan utama keluarga dan profesional Indonesia yang mencetak generasi cerdas, percaya diri, dan siap menghadapi tantangan akademik maupun karier.'}
            </p>
            <span className="mt-auto block h-1 w-[52px] rounded-pill bg-accent" aria-hidden="true" />
          </article>

          <article
            data-reveal
            className="rounded-xl border border-border bg-white p-[clamp(26px,3.4vw,36px)] shadow-soft"
          >
            <div className="mb-5 flex items-center gap-[14px]">
              <span className="grid size-[46px] flex-none place-items-center rounded-[14px] bg-blue-soft text-blue">
                <Icon name="compass" size={24} />
              </span>
              <h3 className="text-[19px] font-bold tracking-[-0.02em]">
                {visi_misi.misiJudul || 'Misi Kami'}
              </h3>
            </div>

            <ol className="grid gap-[13px]">
              {misiItems.map((item: string, idx: number) => (
                <li key={idx} className="flex items-start gap-[11px]">
                  <span className="mt-px grid size-[23px] flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#e31e24,#b91c1c)] text-[9.5px] font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <p className="text-[12.5px] leading-[1.62] text-ink-soft">{item}</p>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  )
}
