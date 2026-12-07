import { withPayload } from '@payloadcms/next/withPayload'
import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'
import path from 'path'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  // The worktree has no node_modules of its own; they live two levels up at the parent
  // repo root. Setting turbopack.root lets Turbopack resolve packages from there.
  turbopack: {
    root: path.resolve(process.cwd(), '..', '..'),
  },
  images: {
    // Cloudinary CDN delivery for all unstructured binary media offloaded from Supabase.
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
}

export default withNextIntl(withPayload(nextConfig))
