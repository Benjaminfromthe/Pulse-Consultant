const { Client } = require('pg')

;(async () => {
  const cs = process.env.DIRECT_URL || process.env.DATABASE_URL
  const client = new Client({ connectionString: cs, ssl: { rejectUnauthorized: false } })
  try {
    await client.connect()
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name")
    const names = res.rows.map((r) => r.table_name)
    const wanted = ['users', 'media', 'services', 'industries', 'case_studies', 'team_members', 'insights', 'inquiries']
    console.log(JSON.stringify({
      connected: true,
      total_public_tables: names.length,
      payload_tables_present: wanted.filter((w) => names.includes(w)),
      payload_tables_missing: wanted.filter((w) => !names.includes(w)),
    }, null, 2))
    const cols = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name='media' ORDER BY ordinal_position")
    const cnames = cols.rows.map((r) => r.column_name)
    const camel = ['cloudinaryPublicId', 'cloudinarySecureUrl', 'cloudinaryResourceType', 'category', 'prefix']
    const snake = ['cloudinary_public_id', 'cloudinary_secure_url', 'cloudinary_resource_type', 'category', 'prefix']
    console.log(JSON.stringify({
      media_columns_count: cnames.length,
      media_cloudinary_camel_present: camel.filter((h) => cnames.includes(h)),
      media_cloudinary_snake_present: snake.filter((n) => cnames.includes(n)),
      media_sample: cnames.slice(0, 14),
    }, null, 2))
  } catch (e) {
    console.error('pg-check-failed', e.message)
    process.exit(1)
  } finally {
    try { await client.end() } catch {}
  }
})()
