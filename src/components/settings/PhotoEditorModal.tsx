'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react'

const SIZE = 512

type Transform = { scale: number; rotation: number; x: number; y: number }
const INITIAL: Transform = { scale: 1, rotation: 0, x: 0, y: 0 }

/** Drawn dimensions (pre-rotation) plus the screen-space pan limits. */
function geometry(img: HTMLImageElement, t: Transform) {
  const swapped = t.rotation % 180 !== 0
  const sourceW = swapped ? img.naturalHeight : img.naturalWidth
  const sourceH = swapped ? img.naturalWidth : img.naturalHeight
  const base = Math.max(SIZE / (sourceW || 1), SIZE / (sourceH || 1)) * t.scale
  const drawW = sourceW * base
  const drawH = sourceH * base
  const screenW = swapped ? drawH : drawW
  const screenH = swapped ? drawW : drawH
  return {
    drawW,
    drawH,
    maxX: Math.max(0, (screenW - SIZE) / 2),
    maxY: Math.max(0, (screenH - SIZE) / 2),
  }
}

/**
 * Canvas crop editor for the existing avatar. The image is loaded from the
 * same-origin `/api/account/photo/image` proxy, so `toBlob()` never taints.
 */
export default function PhotoEditorModal({
  src,
  displayName,
  onCancel,
  onSave,
}: {
  src: string
  displayName: string
  onCancel: () => void
  onSave: (file: File) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const dragRef = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const [transform, setTransform] = useState<Transform>(INITIAL)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState('')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const image = new Image()
    image.onload = () => {
      imageRef.current = image
      setError('')
      setReady(true)
    }
    image.onerror = () => {
      setError('Could not load the current photo for editing. Please try again.')
    }
    image.src = src
    return () => {
      image.onload = null
      image.onerror = null
    }
  }, [src])

  const clamp = useCallback((next: Transform): Transform => {
    const image = imageRef.current
    if (!image) return next
    const { maxX, maxY } = geometry(image, next)
    return {
      ...next,
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(-maxY, Math.min(maxY, next.y)),
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const image = imageRef.current
    if (!canvas || !image || !ready) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { drawW, drawH } = geometry(image, transform)
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.fillStyle = '#102337'
    ctx.fillRect(0, 0, SIZE, SIZE)
    ctx.save()
    ctx.translate(SIZE / 2 + transform.x, SIZE / 2 + transform.y)
    ctx.rotate((transform.rotation * Math.PI) / 180)
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()

    try {
      setPreview(canvas.toDataURL('image/jpeg', 0.9))
    } catch {
      setError('The edited preview could not be generated. Please try again.')
    }
  }, [transform, ready])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !exporting) onCancel()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onCancel, exporting])

  function setScale(delta: number) {
    setTransform((prev) =>
      clamp({ ...prev, scale: Math.max(1, Math.min(3, Math.round((prev.scale + delta) * 100) / 100)) }),
    )
  }

  function onPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!ready || exporting) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      px: event.clientX,
      py: event.clientY,
      x: transform.x,
      y: transform.y,
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current
    const rect = event.currentTarget.getBoundingClientRect()
    if (!drag || !rect.width) return
    const factor = SIZE / rect.width
    setTransform((prev) =>
      clamp({
        ...prev,
        x: drag.x + (event.clientX - drag.px) * factor,
        y: drag.y + (event.clientY - drag.py) * factor,
      }),
    )
  }

  function endDrag(event: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function save() {
    const canvas = canvasRef.current
    if (!canvas || !ready || exporting) return
    setExporting(true)
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('The edited image could not be exported. Please try again.')
          setExporting(false)
          return
        }
        const file = new File([blob], 'profile-photo-edited.jpg', { type: 'image/jpeg' })
        onSave(file)
      },
      'image/jpeg',
      0.9,
    )
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#06121E]/80 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !exporting) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-editor-title"
        className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="photo-editor-title" className="text-lg font-bold text-[#102337]">
              Edit profile picture
            </h2>
            <p className="truncate text-sm text-[#59636E]">{displayName}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            aria-label="Close photo editor"
            className="rounded-full p-2 text-[#59636E] hover:bg-[#F5F3EE] hover:text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/30 disabled:opacity-50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <div className="relative w-full max-w-[320px]">
            <canvas
              ref={canvasRef}
              width={SIZE}
              height={SIZE}
              aria-label="Crop and reposition your profile photo"
              className={`aspect-square w-full rounded-lg border border-[#D9D7D0] touch-none ${
                ready && !exporting ? 'cursor-grab active:cursor-grabbing' : 'cursor-wait'
              }`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/70 shadow-[0_0_0_1px_rgba(16,35,55,0.35)]" />
          </div>
          <div className="flex flex-col items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#59636E]">
              Avatar preview
            </p>
            <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-[#C9AD76] bg-[#102337]">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Cropped avatar preview" className="h-full w-full object-cover" />
              ) : null}
            </div>
            <p className="max-w-[180px] text-center text-xs text-[#59636E]">
              Drag inside the frame to reposition. Use zoom and rotate to reframe.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 rounded-xl bg-[#F5F3EE] p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScale(-0.1)}
              disabled={!ready || transform.scale <= 1}
              aria-label="Zoom out"
              className="rounded-lg border border-[#D9D7D0] bg-white p-2 text-[#102337] hover:bg-[#EFEBE1] disabled:opacity-40"
            >
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={transform.scale}
              disabled={!ready}
              onChange={(event) =>
                setTransform((prev) => clamp({ ...prev, scale: Number(event.target.value) }))
              }
              aria-label="Zoom"
              className="h-2 flex-1 accent-[#087F75]"
            />
            <button
              type="button"
              onClick={() => setScale(0.1)}
              disabled={!ready || transform.scale >= 3}
              aria-label="Zoom in"
              className="rounded-lg border border-[#D9D7D0] bg-white p-2 text-[#102337] hover:bg-[#EFEBE1] disabled:opacity-40"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-12 text-right text-xs font-semibold text-[#59636E]">
              {Math.round(transform.scale * 100)}%
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setTransform((prev) =>
                  clamp({ ...prev, rotation: (prev.rotation + 90) % 360 }),
                )
              }
              disabled={!ready}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D7D0] bg-white px-3 py-2 text-xs font-semibold text-[#102337] hover:bg-[#EFEBE1] disabled:opacity-40"
            >
              <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Rotate 90°
            </button>
            <button
              type="button"
              onClick={() => setTransform({ ...INITIAL })}
              disabled={!ready}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9D7D0] bg-white px-3 py-2 text-xs font-semibold text-[#102337] hover:bg-[#EFEBE1] disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Reset
            </button>
            <span className="ml-auto text-xs text-[#59636E]">{transform.rotation}° rotation</span>
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            className="rounded-lg border border-[#D9D7D0] px-4 py-2.5 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!ready || Boolean(error) || exporting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#087F75] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#066860] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            {exporting ? 'Saving…' : 'Save edited photo'}
          </button>
        </div>
      </div>
    </div>
  )
}
