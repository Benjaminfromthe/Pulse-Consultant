'use client'

/**
 * Interactive, context-matched background layer.
 * - Canvas particle/mesh motion with subtle pointer + scroll responsiveness.
 * - `pointer-events:none`, `aria-hidden`, `fixed inset-0`, behind content.
 * - Palette/motif adapts to page context (advisory/corporate/services/industries/projects/insights...).
 * - `prefers-reduced-motion: reduce` => static, no animation.
 * - Disabled on /signin & /signup (focus pages) via `enabled` + route check by caller.
 */
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

type Motif = 'mesh' | 'grid' | 'orbit' | 'wave'
type CtxName =
  | 'advisory' | 'corporate' | 'services' | 'industries' | 'projects'
  | 'insights' | 'team' | 'contact' | 'about' | 'default'

interface Palette { a: string; b: string; c: string; motif: Motif }

const PALETTES: Record<CtxName, Palette> = {
  advisory:   { a: '8,127,117',  b: '197,161,91', c: '16,36,61',  motif: 'mesh' },
  corporate:  { a: '16,36,61',   b: '8,127,117',  c: '197,161,91', motif: 'grid' },
  services:   { a: '8,127,117',  b: '16,36,61',   c: '197,161,91', motif: 'orbit' },
  industries: { a: '16,36,61',   b: '8,127,117',  c: '197,161,91', motif: 'grid' },
  projects:   { a: '8,127,117',  b: '197,161,91', c: '16,36,61',  motif: 'mesh' },
  insights:   { a: '197,161,91', b: '8,127,117',  c: '16,36,61',  motif: 'wave' },
  team:       { a: '8,127,117',  b: '16,36,61',   c: '197,161,91', motif: 'orbit' },
  contact:    { a: '8,127,117',  b: '197,161,91', c: '16,36,61',  motif: 'wave' },
  about:      { a: '16,36,61',   b: '8,127,117',  c: '197,161,91', motif: 'mesh' },
  default:    { a: '8,127,117',  b: '197,161,91', c: '16,36,61',  motif: 'mesh' },
}

function ctxForPath(p: string | null): CtxName {
  const s = (p || '/').toLowerCase()
  if (s.startsWith('/services')) return 'services'
  if (s.startsWith('/industries')) return 'industries'
  if (s.startsWith('/projects') || s.startsWith('/case-studies')) return 'projects'
  if (s.startsWith('/insights')) return 'insights'
  if (s.startsWith('/team')) return 'team'
  if (s.startsWith('/contact')) return 'contact'
  if (s.startsWith('/about')) return 'about'
  if (s === '/') return 'advisory'
  return 'default'
}

export default function InteractiveBackground({ enabled = true }: { enabled?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pathname = usePathname()
  const ctx = ctxForPath(pathname)
  const focusPage = /\/(signin|signup|sign-in|sign-up)(\/|$)/i.test(pathname || '')
  const active = enabled && !focusPage

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const palette = PALETTES[ctx] ?? PALETTES.default
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let width = 0, height = 0
    let raf = 0
    let t = 0
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let scrollY = 0, scrollTarget = 0

    type P = { x: number; y: number; vx: number; vy: number; r: number; c: string }
    let particles: P[] = []

    const count = reduce ? 0 : Math.round(Math.min(90, Math.max(28, (window.innerWidth * window.innerHeight) / 26000)))

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      canvas!.width = Math.floor(width * dpr)
      canvas!.height = Math.floor(height * dpr)
      canvas!.style.width = width + 'px'
      canvas!.style.height = height + 'px'
      context!.setTransform(dpr, 0, 0, dpr, 0, 0)
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6,
        c: [palette.a, palette.b, palette.c][Math.floor(Math.random() * 3)],
      }))
      drawStatic()
    }

    function drawStatic() {
      context!.clearRect(0, 0, width, height)
      // subtle static wash
      const g = context!.createRadialGradient(width * 0.5, height * 0.2, 0, width * 0.5, height * 0.2, Math.max(width, height))
      g.addColorStop(0, `rgba(${palette.a},0.06)`)
      g.addColorStop(1, `rgba(${palette.c},0.02)`)
      context!.fillStyle = g
      context!.fillRect(0, 0, width, height)
      for (const p of particles) {
        context!.beginPath()
        context!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        context!.fillStyle = `rgba(${p.c},0.35)`
        context!.fill()
      }
    }

    function frame() {
      t += 0.005
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      scrollY += (scrollTarget - scrollY) * 0.06

      context!.clearRect(0, 0, width, height)
      const g = context!.createRadialGradient(
        width * (0.3 + 0.4 * pointer.x), height * (0.2 + 0.3 * pointer.y), 0,
        width * 0.5, height * 0.5, Math.max(width, height) * 1.1,
      )
      g.addColorStop(0, `rgba(${palette.a},${0.05 + 0.02 * Math.sin(t)})`)
      g.addColorStop(0.5, `rgba(${palette.b},0.03)`)
      g.addColorStop(1, `rgba(${palette.c},0.02)`)
      context!.fillStyle = g
      context!.fillRect(0, 0, width, height)

      const px = (pointer.x - 0.5) * 24
      const py = (pointer.y - 0.5) * 24 + scrollY * 0.02

      for (const p of particles) {
        p.x += p.vx; p.y += p.vy
        if (p.x < -10) p.x = width + 10; if (p.x > width + 10) p.x = -10
        if (p.y < -10) p.y = height + 10; if (p.y > height + 10) p.y = -10
      }
      // connecting lines
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        const ax = a.x + px, ay = a.y + py
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j]
          const dx = a.x - b.x, dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 < 120 * 120) {
            const alpha = (1 - Math.sqrt(d2) / 120) * 0.12
            context!.strokeStyle = `rgba(${palette.a},${alpha})`
            context!.lineWidth = 0.6
            context!.beginPath(); context!.moveTo(ax, ay); context!.lineTo(b.x + px, b.y + py); context!.stroke()
          }
        }
        context!.beginPath(); context!.arc(ax, ay, a.r, 0, Math.PI * 2)
        context!.fillStyle = `rgba(${a.c},0.5)`; context!.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / Math.max(1, width)
      pointer.ty = e.clientY / Math.max(1, height)
    }
    const onScroll = () => { scrollTarget = window.scrollY }
    const onResize = () => resize()

    resize()
    if (!reduce) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize, { passive: true })
      raf = requestAnimationFrame(frame)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [active, ctx])

  if (!active) return null
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      style={{ contain: 'strict' }}
    />
  )
}


