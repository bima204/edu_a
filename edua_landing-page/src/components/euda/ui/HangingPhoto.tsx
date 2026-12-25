import type { CSSProperties } from 'react'

export interface HangingPhotoProps {
  image: string
  title: string
  category: string
  numberLabel: string
  strapLength?: number
  breeze?: number
  onSelect?: () => void
  className?: string
  style?: CSSProperties
}

export default function HangingPhoto({
  image,
  title,
  category,
  numberLabel,
  strapLength = 56,
  onSelect,
  className = '',
  style,
}: HangingPhotoProps) {
  return (
    <div className={`flex flex-col items-center ${className}`} style={style}>
      {/* Tali gantung + klip penjepit */}
      <span aria-hidden="true" className="flex flex-col items-center max-[960px]:hidden">
        <span className="size-[7px] rounded-full border border-[#d9ddea] bg-white" />
        <span className="w-px bg-[#86efac]" style={{ height: `${strapLength}px` }} />
        <span className="relative h-[13px] w-[22px] rounded-[4px] border border-[#d3d9e8] bg-[#f2f5fa] shadow-[inset_0_1px_0_#fff]">
          <span className="absolute left-1/2 top-1/2 size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d3d9e8] bg-white" />
        </span>
      </span>

      <button
        type="button"
        onClick={onSelect}
        className="group w-full cursor-pointer rounded-[16px] border border-[#e9ecf5] bg-white p-[9px] text-left shadow-[0_22px_44px_-30px_rgba(17,32,74,0.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:rotate-[-1deg] hover:shadow-[0_30px_60px_-32px_rgba(17,32,74,0.5)]"
        aria-label={`Lihat foto: ${title}`}
      >
        <span className="flex items-center justify-between px-[3px] pb-[9px] pt-[2px] text-[8px] font-extrabold uppercase tracking-[0.16em] text-ink-muted/80">
          <span>{category}</span>
          <span>{numberLabel}</span>
        </span>
        <div className="overflow-hidden rounded-[10px] bg-surface">
          <img
            src={image || '/images/hero-bimbel.jpg'}
            alt={title}
            loading="lazy"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/images/hero-bimbel.jpg')) {
                e.currentTarget.src = '/images/hero-bimbel.jpg'
              }
            }}
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        <span className="mt-[10px] block truncate px-[3px] text-[13px] font-bold tracking-[-0.02em] text-ink">
          {title}
        </span>
      </button>
    </div>
  )
}
