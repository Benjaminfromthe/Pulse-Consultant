'use client'

import { useEffect, useRef, useState } from 'react'
import { Expand, Maximize, Pause, Play, Video, Volume2, VolumeX } from 'lucide-react'

export default function ShowcaseVideo({
  src,
  poster,
  fill = false,
}: {
  src?: string
  poster?: string
  fill?: boolean
}) {
  const ref = useRef<HTMLVideoElement | null>(null)
  const shellRef = useRef<HTMLDivElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const videoSrc = (src || process.env.NEXT_PUBLIC_SHOWCASE_VIDEO_URL || '').trim()
  const hasSource = Boolean(videoSrc) && !failed

  // Respect the visitor's motion preference: no autoplay when reduced.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(query.matches)
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    const video = ref.current
    if (!video || !hasSource || reducedMotion) return
    void video.play().then(() => setPlaying(true)).catch(() => {
      setFailed(true)
      setPlaying(false)
    })
  }, [hasSource, reducedMotion])

  async function togglePlay() {
    const v = ref.current; if (!v) return
    try { if (v.paused) { await v.play(); setPlaying(true) } else { v.pause(); setPlaying(false) } } catch { setFailed(true); setPlaying(false) }
  }
  function toggleMute() { const v = ref.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted) }
  async function expand() {
    const el = shellRef.current; if (!el) return
    try { if (document.fullscreenElement) { await document.exitFullscreen(); setExpanded(false) } else { await el.requestFullscreen(); setExpanded(true) } } catch { /* graceful noop */ }
  }

  return (
    <div className={fill ? 'h-full w-full' : 'mx-auto w-full max-w-5xl'}>
      <div
        ref={shellRef}
        className={`card-hover group relative w-full overflow-hidden rounded-xl border border-[#E1DACB]/70 bg-[#0A1828] shadow-[0_12px_30px_-18px_rgba(10,24,40,0.6)] transition-colors hover:border-[#C8A25E] focus-within:border-[#C8A25E] ${
          fill ? 'min-h-[340px] lg:h-full lg:min-h-full' : 'aspect-video'
        }`}
        onMouseEnter={() => { /* hover spotlight via CSS; no autoplay */ }}
      >
        {hasSource ? (
          <video ref={ref} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] group-focus-within:scale-[1.035]" src={videoSrc} poster={poster} muted={muted} loop playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false) }} aria-label="Platform showcase video" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#102337]" aria-hidden="true"><div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(201,173,118,0.22),transparent_35%),linear-gradient(135deg,rgba(245,243,238,0.08),rgba(16,35,55,0.95))]" /><Video className="relative w-10 h-10 text-[#C9AD76] opacity-45 shrink-0" /></div>
        )}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" style={{ background: 'radial-gradient(circle at var(--px,50%) var(--py,50%), rgba(197,161,91,0.22), transparent 38%), linear-gradient(to top, rgba(16,36,61,.35), transparent 45%)' }} aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 rounded-b-xl bg-gradient-to-t from-[#102337]/95 to-transparent p-3">
          <div className="flex items-center gap-2"><button type="button" onClick={togglePlay} disabled={!hasSource} aria-label={playing ? 'Pause showcase' : 'Play showcase'} className="w-10 h-10 rounded-lg bg-white/95 text-[#102337] flex items-center justify-center hover:bg-[#C9AD76] transition-colors disabled:opacity-50">{playing ? <Pause className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0" />}</button><span className="text-xs font-semibold text-white/80">Platform showcase</span></div>
          <div className="flex items-center gap-2"><button type="button" onClick={toggleMute} disabled={!hasSource} aria-label={muted ? 'Unmute showcase' : 'Mute showcase'} className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors disabled:opacity-50">{muted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}</button><button type="button" onClick={expand} aria-label="Expand showcase" className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors"><Expand className="w-4 h-4 shrink-0" />{expanded ? <Maximize className="w-4 h-4 hidden shrink-0" /> : null}</button></div>
        </div>
      </div>
    </div>
  )
}
