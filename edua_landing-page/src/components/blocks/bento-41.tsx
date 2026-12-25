import { motion } from 'framer-motion'
import { Mic, Volume2 } from 'lucide-react'
import { useSite } from '@/services/siteContext'

const WAVE_BARS = [
  10, 14, 20, 12, 16, 24, 14, 10, 18, 22, 12, 18,
  14, 24, 16, 12, 22, 14, 18, 10, 16, 12, 14, 10,
]

export default function Bento41() {
  const { data } = useSite()
  const bg = data.settings.keunggulan.bentoGrid
  const studentBadge = bg?.card3StudentBadge || 'SISWA'
  const studentPrompt =
    bg?.card3StudentPrompt || 'Kak, bantu jelaskan rumus turunan fungsi untuk latihan besok.'
  const tutorReply =
    bg?.card3TutorReply || 'Siap! Berikut langkah ringkas dan 3 contoh soal yang bisa langsung kamu coba.'
  const judul = bg?.card3Judul || 'Tanya materi, langsung paham'
  const deskripsi =
    bg?.card3Deskripsi ||
    'Diskusikan PR atau materi sulit dengan tutor ramah EduA. Penjelasan runtut, mudah diikuti, tanpa takut salah.'

  return (
    <div className="relative flex h-full min-h-[320px] flex-col justify-between overflow-hidden rounded-[24px] border border-border bg-[linear-gradient(155deg,#ffffff_0%,#f3f7ff_100%)] p-6 text-ink shadow-[0_24px_60px_-38px_rgba(15,33,103,0.18)]">
      {/* Subtle dotted matrix background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(rgba(29,78,216,0.16) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          maskImage: 'radial-gradient(ellipse 75% 65% at 50% 42%, black 20%, transparent 100%)',
        }}
      />

      {/* Interactive Q&A visual */}
      <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center py-2">
        {/* Mic + waveform */}
        <div className="flex w-full items-center justify-center gap-4">
          <div className="grid size-12 flex-none place-items-center rounded-full border border-blue-border bg-white text-blue shadow-[0_10px_24px_-12px_rgba(29,78,216,0.45)]">
            <Mic className="size-5" />
          </div>

          <div className="flex h-7 items-center gap-[5px]">
            {WAVE_BARS.map((height, idx) => (
              <motion.span
                key={idx}
                className="w-[3px] rounded-full bg-blue/80"
                animate={{ height: [Math.max(6, height * 0.45), height, Math.max(6, height * 0.45)] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: idx * 0.06,
                }}
              />
            ))}
          </div>
        </div>

        {/* Student prompt */}
        <p className="mt-4 w-full text-left text-[14px] leading-[1.55] text-ink-soft">
          <span className="mr-2.5 rounded-md bg-blue-soft px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.08em] text-blue">
            {studentBadge}
          </span>
          {studentPrompt}
        </p>

        {/* Tutor response bubble */}
        <div className="mt-3 w-full rounded-[18px] border border-blue-border/80 bg-white px-5 py-3.5 shadow-[0_14px_34px_-20px_rgba(15,33,103,0.28)]">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-6 flex-none place-items-center rounded-full bg-[#0f2167] text-white">
              <Volume2 className="size-3.5" />
            </span>
            <p className="text-[13.5px] leading-[1.55] text-ink">
              {tutorReply}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom copy */}
      <div className="relative z-10 mt-auto">
        <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
          {judul}
        </h3>
        <p className="mt-2 max-w-[600px] text-[13.5px] leading-[1.6] text-ink-muted">
          {deskripsi}
        </p>
      </div>
    </div>
  )
}
