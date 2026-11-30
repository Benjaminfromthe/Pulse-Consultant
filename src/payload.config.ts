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

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— Pulse Consultant CMS',
    },
  },
  collections: [Users, Media, Services, Industries, CaseStudies, TeamMembers, Insights, Inquiries],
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
  // Cloudinary storage for ALL unstructured binary media; Supabase PostgreSQL for structured data only.
  plugins: [cloudinaryMediaStorage],
  sharp,
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
})
