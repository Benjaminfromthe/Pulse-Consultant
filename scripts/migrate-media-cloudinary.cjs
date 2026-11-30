'use strict'
// Ensure Payload `@payloadcms/plugin-cloud-storage` cloudinary fields exist on `media`.
// `@payloadcms/db-postgres` snake_cases names: cloudinary_public_id, cloudinary_secure_url, cloudinary_resource_type.
// Idempotent. No secrets printed. Supabase PostgreSQL only.
const { Client } = require('pg')
;(async () => {
  const cs = (process.env.DIRECT_URL || process.env.DATABASE_URL || '').trim()
  if (!cs) { console.error('DATABASE_URL/DIRECT_URL not set; abort'); process.exit(1) }
  let conn = cs
  try { const u = new URL(cs); for (const k of ['sslmode','sslrootcert','ssl','uselibpqcompat']) u.searchParams.delete(k); conn = u.toString() } catch {}
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } })
  try {
    await client.connect()
    await client.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS cloudinary_public_id text')
    await client.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS cloudinary_secure_url text')
    await client.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS cloudinary_resource_type text')
    await client.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS category text')
    await client.query('ALTER TABLE media ADD COLUMN IF NOT EXISTS prefix text')
    console.log('media cloudinary columns ensured (no secrets printed)')
  } catch (e) { console.error('migrate failed', e.message); process.exit(1) } finally { try { await client.end() } catch {} }
})()
