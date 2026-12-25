import type { ReactNode } from 'react'
import Icon from './Icon'

interface SectionHeadingProps {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  align?: 'center' | 'left'
  id?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  id,
}: SectionHeadingProps) {
  const isLeft = align === 'left'

  return (
    <div
      data-reveal
      className={
        isLeft ? 'mb-[26px] text-left' : 'mb-[46px] text-center max-[640px]:mb-8'
      }
    >
      {eyebrow ? (
        <p className="inline-flex items-center gap-2 rounded-pill border border-accent/20 bg-accent-soft py-[7px] pl-[7px] pr-[15px] text-[11px] font-bold leading-[1.2] tracking-[0.02em] text-accent-dark">
          <span className="grid size-5 flex-none place-items-center rounded-full bg-accent text-white">
            <Icon name="sparkles" size={10} strokeWidth={2.4} />
          </span>
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`mt-[18px] max-w-[840px] text-[clamp(30px,3.9vw,46px)] font-bold leading-[1.12] tracking-[-0.035em] text-balance text-ink max-[640px]:text-[clamp(27px,8vw,34px)] ${
          isLeft ? 'mx-0' : 'mx-auto'
        }`}
        id={id}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-[14px] max-w-[620px] text-[15px] leading-[1.7] text-ink-muted max-[640px]:text-sm ${
            isLeft ? 'mx-0' : 'mx-auto'
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
