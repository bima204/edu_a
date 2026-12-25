import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useSite } from '@/services/siteContext'

const ORBIT_POSITIONS = [
  { angle: 185, radius: 112, size: 'size-9' },
  { angle: 158, radius: 74, size: 'size-9' },
  { angle: 342, radius: 74, size: 'size-9' },
  { angle: 325, radius: 116, size: 'size-9' },
  { angle: 86, radius: 74, size: 'size-9' },
  { angle: 88, radius: 116, size: 'size-9' },
]

export default function Bento3() {
  const { data } = useSite()
  const bg = data.settings.keunggulan.bentoGrid
  const avatars = (bg?.card1Avatars || []).slice(0, 6)
  const judul = bg?.card1Judul || 'Belajar bersama, langsung'
  const deskripsi =
    bg?.card1Deskripsi ||
    'Tutor dan siswa berdiskusi dalam satu sesi interaktif, lengkap dengan pantauan progres untuk orang tua.'

  return (
    <div className="group relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-[24px] border border-border bg-[linear-gradient(155deg,#0b1742_0%,#142d88_100%)] p-6 text-white shadow-[0_24px_60px_-32px_rgba(11,23,66,0.5)]">
      {/* Concentric radar visual */}
      <div className="relative flex flex-1 items-center justify-center py-4">
        <div className="relative size-[240px]">
          {[232, 184, 138, 96].map((diameter, idx) => (
            <motion.div
              key={diameter}
              initial={{ opacity: 0.45, scale: 0.98 }}
              animate={{ opacity: [0.3, 0.65, 0.3], scale: [0.99, 1.01, 0.99] }}
              transition={{ duration: 4.5 + idx * 0.7, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/20"
              style={{ width: diameter, height: diameter }}
            />
          ))}

          {/* Faint radial lines */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full text-white/10"
            viewBox="0 0 240 240"
            fill="none"
          >
            <line x1="120" y1="120" x2="14" y2="108" stroke="currentColor" strokeDasharray="3 4" />
            <line x1="120" y1="120" x2="218" y2="58" stroke="currentColor" strokeDasharray="3 4" />
            <line x1="120" y1="120" x2="122" y2="232" stroke="currentColor" strokeDasharray="3 4" />
          </svg>

          {/* Center glowing core */}
          <motion.div
            animate={{ boxShadow: ['0 0 22px rgba(96,165,250,0.3)', '0 0 38px rgba(147,197,253,0.55)', '0 0 22px rgba(96,165,250,0.3)'] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/2 top-1/2 z-10 grid size-[62px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#142d88] ring-8 ring-white/15"
          >
            <Sparkles className="size-6 stroke-[2]" />
          </motion.div>

          {/* Orbiting avatars */}
          {avatars.map((avatar, i) => {
            const pos = ORBIT_POSITIONS[i % ORBIT_POSITIONS.length]
            const rad = (pos.angle * Math.PI) / 180
            const x = 120 + Math.cos(rad) * (pos.radius * 0.94)
            const y = 120 + Math.sin(rad) * (pos.radius * 0.94)
            return (
              <motion.div
                key={`${avatar.src}-${i}`}
                animate={{ y: [0, i % 2 === 0 ? -4 : 4, 0] }}
                transition={{ duration: 3.5 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                style={{ left: x, top: y }}
              >
                <div className={`relative ${pos.size} rounded-full border-2 border-white bg-white shadow-lg`}>
                  {avatar.src ? (
                    <img
                      src={avatar.src}
                      alt=""
                      className="size-full rounded-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="grid size-full place-items-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-800">
                      {i + 1}
                    </span>
                  )}
                  {avatar.online && (
                    <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#0f2167] bg-emerald-400" />
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Bottom copy */}
      <div className="relative z-10 mt-auto">
        <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
          {judul}
        </h3>
        <p className="mt-2 max-w-[300px] text-[13.5px] leading-[1.6] text-white/75">
          {deskripsi}
        </p>
      </div>
    </div>
  )
}
