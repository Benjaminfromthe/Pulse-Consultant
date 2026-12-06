'use client'

/**
 * YouTube-style hover/focus preview motion wrapper.
 * GPU-friendly transforms, clean transitions, no navigation changes.
 * `prefers-reduced-motion: reduce` disables motion.
 */
import type { ReactNode } from 'react'

export default function CardHover({
  children,
  className = '',
  ...rest
}: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card-hover ${className}`} {...rest}>
      {children}
    </div>
  )
}
