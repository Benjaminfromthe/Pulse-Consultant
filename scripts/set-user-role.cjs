'use strict'
// One-off: set a user's role (e.g. viewer -> super-admin) WITHOUT printing secrets.
// Usage: node --env-file=.env.local scripts/set-user-role.cjs you@example.com super-admin
// Role must be one of: super-admin | editor | viewer
const { Client } = require('pg')
;(async () => {
  const email = (process.argv[2] || '').trim()
  const role = (process.argv[3] || 'super-admin').trim()
  if (!email) { console.error('usage: node scripts/set-user-role.cjs <email> [super-admin|editor|viewer]'); process.exit(1) }
  if (!['super-admin', 'editor', 'viewer'].includes(role)) { console.error('invalid role'); process.exit(1) }
  const cs = (process.env.DIRECT_URL || process.env.DATABASE_URL || '').trim()
  if (!cs) { console.error('DATABASE_URL/DIRECT_URL not set; abort'); process.exit(1) }
  let conn = cs
  try { const u = new URL(cs); for (const k of ['sslmode', 'sslrootcert', 'ssl', 'uselibpqcompat']) u.searchParams.delete(k); conn = u.toString() } catch {}
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } })
  try {
    await client.connect()
    const res = await client.query('UPDATE users SET role=$1 WHERE email=$2', [role, email])
    // Optional read-back WITHOUT printing email/secrets
    const check = await client.query('SELECT role FROM users WHERE email=$1', [email])
    console.log(JSON.stringify({ updated: res.rowCount, role: check.rows[0]?.role || null, secrets_printed: false }))
  } catch (e) { console.error('set-user-role failed', e.message); process.exit(1) } finally { try { await client.end() } catch {} }
})()
