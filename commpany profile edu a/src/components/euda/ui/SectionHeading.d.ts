import React from 'react'

export interface SectionHeadingProps {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  align?: 'center' | 'left'
  id?: string
}

export default function SectionHeading(_props: SectionHeadingProps): React.JSX.Element
