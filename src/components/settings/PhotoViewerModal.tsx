'use client'

import { useEffect, useRef } from 'react'
import { Camera, Pencil, Trash2, X } from 'lucide-react'
import { PHOTO_ACCEPT } from '@/lib/photo'

/**
 * Full-size profile photo lightbox with quick actions.
 * `src` must be same-origin (`/api/account/photo/image`) so the Edit action
 * can hand a non-tainted image to the canvas editor.
 */
export default function PhotoViewerModal({
  src,
  displayName,
  busy,
  onClose,
  onEdit,
  onReplace,
  onRemove,
}: {
  src: string
  displayName: string
  busy: boolean
  onClose: () => void
  onEdit: () => void
  onReplace: (file: File) => void
  onRemove: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const buttonClass =
    'inline-flex items-center justify-center gap-2 rounded-lg border border-[#D9D7D0] px-4 py-2 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] transition-colors disabled:opacity-50 disabled:cursor-not-allowed'

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06121E]/80 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-viewer-title"
        className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="photo-viewer-title" className="text-lg font-bold text-[#102337]">
              Profile picture
            </h2>
            <p className="truncate text-sm text-[#59636E]">{displayName}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close profile picture"
            className="rounded-full p-2 text-[#59636E] hover:bg-[#F5F3EE] hover:text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/30"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center rounded-xl bg-[#F5F3EE] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`Full-size profile picture of ${displayName}`}
            className="max-h-[60vh] w-auto max-w-full rounded-lg object-contain"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102337] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1B3659] transition-colors disabled:opacity-50"
          >
            <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className={buttonClass}
          >
            <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
            Replace / Upload new
          </button>
          <button type="button" onClick={onRemove} disabled={busy} className={buttonClass}>
            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            Remove
          </button>
          <button type="button" onClick={onClose} className={`${buttonClass} ml-auto`}>
            Close
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={PHOTO_ACCEPT}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) onReplace(file)
            }}
          />
        </div>
        <p className="mt-3 text-xs text-[#59636E]">
          Press Escape or click outside the image to close.
        </p>
      </div>
    </div>
  )
}
