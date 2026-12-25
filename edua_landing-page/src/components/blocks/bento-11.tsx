import { motion } from 'framer-motion'
import { ChevronRight, Plus, Search, Wifi } from 'lucide-react'
import { useSite } from '@/services/siteContext'

export default function Bento11() {
  const { data } = useSite()
  const bg = data.settings.keunggulan.bentoGrid
  const classes = bg?.card2Classes || []
  const appTitle = bg?.card2AppTitle || 'Portal EduA'
  const searchPlaceholder = bg?.card2SearchPlaceholder || 'Cari jadwal atau materi'
  const activityTitle = bg?.card2ActivityTitle || 'Aktivitas Terbaru'
  const sortLabel = bg?.card2SortLabel || 'Urut · Terkini'
  const judul = bg?.card2Judul || 'Pantau kelas dari genggaman'
  const deskripsi =
    bg?.card2Deskripsi ||
    'Lihat jadwal, kehadiran tutor, hingga laporan perkembangan belajar langsung dari Portal Siswa di ponsel Anda.'

  return (
    <div className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-[24px] border border-border bg-[linear-gradient(155deg,#ffffff_0%,#f5f8ff_100%)] px-7 pt-6 pb-7 text-ink shadow-[0_24px_60px_-38px_rgba(15,33,103,0.18)]">
      {/* Phone mockups area */}
      <div className="relative mx-auto flex h-[265px] w-full max-w-[520px] items-start justify-center overflow-hidden pt-2">
        {/* Left faint phone */}
        <div
          aria-hidden="true"
          className="absolute left-[13%] top-8 h-[310px] w-[190px] -rotate-[2deg] rounded-[34px] border border-blue-border/60 bg-blue-soft/60 opacity-70 max-[640px]:hidden"
        />
        {/* Right faint phone */}
        <div
          aria-hidden="true"
          className="absolute right-[13%] top-8 h-[310px] w-[190px] rotate-[2deg] rounded-[34px] border border-blue-border/60 bg-blue-soft/60 opacity-70 max-[640px]:hidden"
        />

        {/* Center main phone */}
        <motion.div
          initial={{ y: 6 }}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 h-[340px] w-[285px] rounded-[42px] border-[4px] border-[#0f2167]/15 bg-white p-3.5 shadow-[0_24px_60px_-20px_rgba(15,33,103,0.22)]"
        >
          {/* Status bar */}
          <div className="flex items-center justify-between px-3 pb-3 pt-1 text-[11px] font-semibold text-ink">
            <span>9:41</span>
            <span className="h-[18px] w-[70px] rounded-full bg-[#0f2167]" />
            <span className="flex items-center gap-1.5">
              <Wifi className="size-3 text-ink-soft" />
              <span className="h-2.5 w-4 rounded-[3px] border border-ink/40 p-[1.5px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-[#0f2167]" />
              </span>
            </span>
          </div>

          {/* App header */}
          <div className="flex items-center justify-between px-1 pb-2.5">
            <span className="grid size-6 place-items-center rounded-full bg-blue-soft text-blue">
              <span className="size-2 rounded-full bg-blue" />
            </span>
            <span className="text-[12.5px] font-bold tracking-[-0.01em] text-ink">
              {appTitle}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
              Aktif
            </span>
          </div>

          {/* Mini Student Dashboard Summary */}
          <div className="rounded-2xl bg-gradient-to-br from-[#142d88] to-[#1e40af] p-2.5 text-white shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[9.5px] text-blue-100">Dashboard Siswa</p>
                <p className="text-[11.5px] font-extrabold leading-tight">Alya Wijaya · SD</p>
              </div>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold">
                6/8 Sesi
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[9.5px]">
              <div className="rounded-lg bg-white/10 px-2 py-1">
                <div className="text-blue-100">Kehadiran</div>
                <div className="font-bold">100% Hadir</div>
              </div>
              <div className="rounded-lg bg-white/10 px-2 py-1">
                <div className="text-blue-100">Tagihan</div>
                <div className="font-bold">Lunas · Des</div>
              </div>
            </div>
          </div>

          {/* Recent list header */}
          <div className="mt-3 flex items-center justify-between px-1 text-[10px]">
            <span className="font-bold text-ink">{activityTitle}</span>
            <span className="text-ink-muted">{sortLabel}</span>
          </div>

          {/* Class rows */}
          <div className="mt-2 space-y-2 px-1">
            {classes.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-b-0"
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`mt-1.5 size-2 rounded-full ${
                      item.active ? 'bg-emerald-500 animate-pulse' : 'bg-blue/40'
                    }`}
                  />
                  <div>
                    <p className="text-[11px] font-semibold text-ink leading-tight">
                      {item.name} <span className="font-normal text-ink-muted">{item.repo}</span>
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-ink-muted">{item.status}</p>
                  </div>
                </div>
                <ChevronRight className="size-3.5 text-ink-muted/60" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottom fade mask */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#f5f8ff] via-[#f5f8ff]/85 to-transparent"
        />
      </div>

      {/* Bottom copy */}
      <div className="relative z-30 -mt-1">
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
