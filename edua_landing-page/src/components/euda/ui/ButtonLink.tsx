import React from 'react'
import { Link } from 'react-router-dom'

const BASE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-bold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue cursor-pointer select-none'

const SIZES = {
  sm: 'h-[36px] px-[16px] text-[12.5px]',
  md: 'h-[42px] px-[20px] text-[13px]',
  lg: 'h-[48px] px-[24px] text-[14px]',
}

const VARIANTS = {
  primary:
    'bg-[#0f2167] text-white border border-transparent shadow-[0_14px_28px_-16px_rgba(15,33,103,0.75)] hover:bg-[#142d88] hover:-translate-y-px active:scale-[0.98]',
  accent:
    'bg-[linear-gradient(135deg,#e31e24,#b91c1c)] text-white border border-transparent shadow-[0_14px_28px_-14px_rgba(227,30,36,0.75)] hover:brightness-110 hover:-translate-y-px active:scale-[0.98]',
  blue:
    'bg-[linear-gradient(150deg,#1e40af,#0f2167)] text-white border border-transparent shadow-[0_14px_28px_-16px_rgba(20,45,136,0.75)] hover:brightness-110 hover:-translate-y-px active:scale-[0.98]',
  ghost:
    'bg-white text-primary-dark border border-border-strong shadow-xs hover:bg-accent-soft hover:text-accent hover:border-accent/30',
  outline:
    'bg-transparent text-white border border-white/40 hover:bg-white/15',
}

export interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string
  href?: string
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  className?: string
  children: React.ReactNode
}

export default function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  style,
  children,
  onClick,
  ...rest
}: ButtonLinkProps) {
  const classes = `${BASE} ${SIZES[size] || SIZES.md} ${VARIANTS[variant] || VARIANTS.primary} ${className}`

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        style={style}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
      >
        {children}
      </Link>
    )
  }

  const targetHref = href || '#'
  const isExternal = targetHref.startsWith('http')

  return (
    <a
      href={targetHref}
      className={classes}
      style={style}
      onClick={onClick}
      {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  )
}
