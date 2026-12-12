'use client'

import { useState } from 'react'
import Image from 'next/image'
import InsightVisual from './InsightVisual'

/**
 * Renders an insight's featured image, falling back to the deterministic
 * concept artwork if the image is missing or fails to load. This guarantees
 * cards never show a broken image icon or an empty grey block.
 */
export default function InsightMedia({
  slug,
  title,
  featuredImageUrl,
}: {
  slug: string
  title: string
  featuredImageUrl?: string
}) {
  const [failed, setFailed] = useState(false)

  if (!featuredImageUrl || failed) {
    return <InsightVisual slug={slug} title={title} />
  }

  return (
    <Image
      src={featuredImageUrl}
      alt={title}
      fill
      sizes="(max-width: 768px) 100vw, 400px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  )
}
