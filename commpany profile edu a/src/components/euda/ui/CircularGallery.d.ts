import React from 'react'

export interface CircularGalleryProps {
  children?: React.ReactNode
  bend?: number
  textColor?: string
  borderRadius?: number
  font?: string
  scrollSpeed?: number
  scrollEase?: number
  gap?: number
  itemAspect?: number
  itemSize?: number
  fadeEdges?: number
  shadow?: number
  autoScroll?: number
  snap?: boolean
  openOnClick?: boolean
  intro?: boolean
  onItemClick?: (index: number) => void
  onActiveChange?: (index: number) => void
  dpr?: number
  style?: React.CSSProperties
  className?: string
}

export interface CircularGalleryItemProps {
  image: string
  text: string
  description?: string
  alt?: string
}

export function CircularGalleryItem(_props: CircularGalleryItemProps): null
export default function CircularGallery(_props: CircularGalleryProps): React.JSX.Element
