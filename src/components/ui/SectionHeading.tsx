import type { ReactNode } from 'react'

type Props = {
  variant?: 'caps' | 'italic' | 'italicLong'
  as?: 'h1' | 'h2' | 'h3'
  id?: string
  className?: string
  children: ReactNode
}

const styles = {
  // "CHOOSE YOUR OWN DESTINATION"
  caps: 'font-caps uppercase leading-[0.95] tracking-[0.02em] text-5xl sm:text-6xl lg:text-7xl text-shadow-soft',
  // "About us", "Membership/premium tour", "Contact us"
  italic: 'font-italic font-normal not-italic leading-[1.08] text-4xl sm:text-5xl lg:text-6xl text-shadow-soft',
  // Sentence-length titles: smaller, looser, balanced line breaks
  italicLong: 'font-italic font-normal not-italic leading-[1.32] tracking-[0.01em] text-[1.9rem] sm:text-4xl lg:text-[2.6rem] text-shadow-soft [text-wrap:balance]',
}

export function SectionHeading({ variant = 'caps', as: Tag = 'h2', id, className = '', children }: Props) {
  return <Tag id={id} className={`${styles[variant]} ${className}`}>{children}</Tag>
}
