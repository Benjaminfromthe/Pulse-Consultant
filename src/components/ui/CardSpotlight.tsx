'use client'

import { useEffect } from 'react'

/**
 * Adds a cursor-following gold spotlight to every `.card-hover` card.
 *
 * A single delegated pointer listener writes `--pc-mx` / `--pc-my` on the
 * hovered card, and CSS renders the spotlight from those variables. Updates are
 * throttled to one per animation frame. Devices without a fine pointer and
 * visitors who prefer reduced motion are left untouched.
 */
export default function CardSpotlight() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reduceMotion.matches) return

    let frame = 0
    let card: HTMLElement | null = null
    let clientX = 0
    let clientY = 0

    const apply = () => {
      frame = 0
      if (!card) return
      const rect = card.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const x = Math.min(Math.max(clientX - rect.left, 0), rect.width)
      const y = Math.min(Math.max(clientY - rect.top, 0), rect.height)
      card.style.setProperty('--pc-mx', `${x.toFixed(1)}px`)
      card.style.setProperty('--pc-my', `${y.toFixed(1)}px`)
    }

    const onPointerMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest('.card-hover') : null
      if (!(target instanceof HTMLElement)) return
      card = target
      clientX = event.clientX
      clientY = event.clientY
      if (!frame) frame = window.requestAnimationFrame(apply)
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onPointerMove)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
