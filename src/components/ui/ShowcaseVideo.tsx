'use client'

import { useRef, useState } from 'react'
import { Expand, Maximize, Pause, Play, Video, Volume2, VolumeX } from 'lucide-react'

export default function ShowcaseVideo({ src, poster }: { src?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  const shellRef = useRef<HTMLDivElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [failed, setFailed] = useState(false)
  const videoSrc = (src || process.env.NEXT_PUBLIC_SHOWCASE_VIDEO_URL || '').trim()
  const hasSource = Boolean(videoSrc) && !failed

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
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-3"><span className="text-xs font-semibold uppercase tracking-widest text-[#087F75]">10-second platform showcase</span><span className="text-xs text-[#59636E]">Google Flow ready</span></div>
      <div ref={shellRef} className="card-hover group relative aspect-video overflow-hidden rounded-2xl border border-[#D9D7D0] bg-[#102337] shadow-xl" onMouseEnter={() => { /* hover spotlight via CSS; no autoplay */ }}>
        {hasSource ? (
          <video ref={ref} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] group-focus-within:scale-[1.035]" src={videoSrc} poster={poster} muted={muted} playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false) }} aria-label="10-second platform showcase video" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#102337] px-6 text-center text-white"><Video className="w-9 h-9 text-[#C9AD76] shrink-0" aria-hidden="true" /><p className="text-lg font-semibold">10-second platform showcase</p><p className="max-w-md text-sm text-white/65">Add a Google Flow export or Cloudinary `video/mp4` URL to <code className="text-[#C9AD76]">NEXT_PUBLIC_SHOWCASE_VIDEO_URL</code> or Payload Media `showcase-video`. The player controls remain ready; no placeholder video is claimed.</p></div>
        )}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" style={{ background: 'radial-gradient(circle at var(--px,50%) var(--py,50%), rgba(197,161,91,0.22), transparent 38%), linear-gradient(to top, rgba(16,36,61,.35), transparent 45%)' }} aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-[#102337]/90 to-transparent p-4">
          <div className="flex items-center gap-2"><button type="button" onClick={togglePlay} disabled={!hasSource} aria-label={playing ? 'Pause showcase' : 'Play showcase'} className="w-10 h-10 rounded-lg bg-white/95 text-[#102337] flex items-center justify-center hover:bg-[#C9AD76] transition-colors disabled:opacity-50">{playing ? <Pause className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0" />}</button><span className="text-xs font-semibold text-white/80">0:00 / 0:10</span></div>
          <div className="flex items-center gap-2"><button type="button" onClick={toggleMute} disabled={!hasSource} aria-label={muted ? 'Unmute showcase' : 'Mute showcase'} className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors disabled:opacity-50">{muted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0" />}</button><button type="button" onClick={expand} aria-label="Expand showcase" className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors"><Expand className="w-4 h-4 shrink-0" />{expanded ? <Maximize className="w-4 h-4 hidden shrink-0" /> : null}</button></div>
        </div>
      </div>
    </div>
  )
}
