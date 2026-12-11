import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import path from 'path'
import { fileURLToPath } from 'url'
import { Services } from './collections/Services'
import { Industries } from './collections/Industries'
import { CaseStudies } from './collections/CaseStudies'
import { TeamMembers } from './collections/TeamMembers'
import { Insights } from './collections/Insights'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { Inquiries } from './collections/Inquiries'
import { Bookings } from './collections/Bookings'
import { cloudinaryMediaStorage } from './lib/storage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Supabase PostgreSQL pooler over TLS on Vercel.
 *
 * `pg` v8 maps `sslmode=require` to `verify-full`, and a `sslrootcert` filesystem
 * path / Supabase CA bundle isn't reliably present on Vercel -> `SELF_SIGNED_CERT_IN_CHAIN`.
 * We keep TLS encryption but set `ssl.rejectUnauthorized = false`, and strip
 * `sslmode`/`sslrootcert`/`ssl`/`uselibpqcompat` from the connection string so they
 * can't re-enable cert chain verification. No credentials are hardcoded or logged.
 *
 * `DATABASE_URL` (pooler :6543) || `DATABASE_URI`; migrations/`PAYLOAD_DB_PUSH`
 * reuse `DIRECT_URL` via `schema-push` (`DATABASE_URL=$DIRECT_URL`).
 */
function buildPoolConfig(): { connectionString: string; ssl?: { rejectUnauthorized: boolean } } {
  const raw = (process.env.DATABASE_URL || process.env.DATABASE_URI || '').trim()
  let connectionString = raw
  if (raw) {
    try {
      const u = new URL(raw)
      for (const k of ['sslmode', 'sslrootcert', 'ssl', 'uselibpqcompat']) u.searchParams.delete(k)
      connectionString = u.toString()
    } catch {
      connectionString = raw
    }
  }
  return {
    connectionString,
    ssl: raw ? { rejectUnauthorized: false } : undefined,
  }
}

/**
 * Build the CSRF origin allowlist.
 *
 * Payload auto-adds `serverURL` to `csrf` during config sanitization, but only if it
 * is an exact string match for the browser's `Origin` header on the POST request.
 * Any mismatch (trailing slash, wrong env value, Vercel preview URL) silently drops the
 * auth cookie → `req.user = null` → 403 "You are not allowed to perform this action."
 *
 * We build the list explicitly so every plausible origin is covered:
 *   • NEXT_PUBLIC_SERVER_URL   – production Vercel URL set in Vercel env vars
 *   • VERCEL_URL               – auto-injected by Vercel for preview deployments
 *   • localhost variants       – local development
 */
function buildCsrfOrigins(): string[] {
  const origins = new Set<string>()

  const serverURL = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  if (serverURL) origins.add(serverURL)

  // Vercel injects VERCEL_URL as the bare host (no protocol) for the current deployment.
  const vercelHost = (process.env.VERCEL_URL || '').replace(/\/$/, '')
  if (vercelHost) origins.add(`https://${vercelHost}`)

  // Always allow localhost for local dev regardless of env vars.
  origins.add('http://localhost:3000')
  origins.add('http://localhost:3001')

  return [...origins].filter(Boolean)
}

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— Pulse Consultant CMS',
    },
  },
  collections: [Users, Media, Services, Industries, CaseStudies, TeamMembers, Insights, Inquiries, Bookings],
  editor: lexicalEditor(),
  // Keep the fallback so `next build` (which runs NODE_ENV=production without .env.local) succeeds
  // without Supabase credentials. Override PAYLOAD_SECRET in .env.local and on Vercel.
  secret: process.env.PAYLOAD_SECRET || 'fallback-secret-change-me',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: buildPoolConfig(),
    push: process.env.PAYLOAD_DB_PUSH === 'true',
  }),
  // Explicit CSRF origin allowlist — covers production URL, Vercel preview URLs, and localhost.
  // Payload also auto-adds serverURL, but explicit is safer against trailing-slash mismatches.
  csrf: buildCsrfOrigins(),
  // Cloudinary storage for ALL unstructured binary media; Supabase PostgreSQL for structured data only.
  plugins: [cloudinaryMediaStorage],
  sharp,
  serverURL: (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, ''),
})
