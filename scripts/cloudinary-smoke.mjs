/**
 * Safe Cloudinary smoke check for the Pulse Consultant Payload Media architecture.
 *
 * Verifies `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`
 * are non-empty WITHOUT printing any secret. Uploads a tiny generated image + a tiny
 * raw/PDF asset via `cloudinary.uploader.upload_stream` (`resource_type: 'auto'`,
 * `folder: 'pulse-consultant/smoke/'`), prints `secure_url` + `public_id` +
 * `resource_type`, checks generated CDN URL form, then `cloudinary.uploader.destroy`
 * cleans up. No Payload DB required.
 *
 * Run (Node 20+; `cloudinary` installed):
 *   node --env-file=.env.local scripts/cloudinary-smoke.mjs
 *
 * NOTE for PDF testing: Cloudinary Dashboard -> Settings -> Security ->
 * check "Allow delivery of PDF and ZIP files", else PDF/ZIP delivery returns 401.
 */
import { v2 as cloudinary } from 'cloudinary'

const nz = (v) => typeof v === 'string' && v.trim().length > 0

const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

// 1) Detect non-empty WITHOUT printing values
const envReport = {
  CLOUDINARY_CLOUD_NAME_set: nz(cloudName),
  CLOUDINARY_CLOUD_NAME_is_ytpvaupb: cloudName === 'ytpvaupb',
  CLOUDINARY_API_KEY_set: nz(apiKey),
  CLOUDINARY_API_SECRET_set: nz(apiSecret),
}
console.log('[cloudinary-smoke] env (no secrets printed):', JSON.stringify(envReport))

if (!nz(cloudName) || !nz(apiKey) || !nz(apiSecret)) {
  console.error('[cloudinary-smoke] Missing CLOUDINARY_*; aborting.')
  process.exit(1)
}

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

const FOLDER = 'pulse-consultant/smoke'

function uploadStream(buffer, filename, resource_type = 'auto') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: FOLDER, resource_type, use_filename: true, unique_filename: true, overwrite: false, invalidate: true },
      (err, res) => (err ? reject(err) : resolve(res)),
    )
    stream.end(buffer)
  })
}

async function destroySafe(publicId, resource_type) {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type, invalidate: true })
  } catch (e) {
    console.warn('[cloudinary-smoke] cleanup destroy failed (non-fatal):', e?.message ?? String(e))
  }
}

// 1x1 transparent PNG (generated, no external asset)
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)
// real, valid one-page PDF shipped in /public (smoke only; deleted after upload)
const { readFileSync } = await import('node:fs')
const pdf = readFileSync(new URL('../public/pulse-consultant-company-profile.pdf', import.meta.url))

const results = []
async function run(label, buffer, filename) {
  const created = []
  try {
    const res = await uploadStream(buffer, filename, 'auto')
    const public_id = res?.public_id
    const secure_url = res?.secure_url
    const resource_type = res?.resource_type
    const cdnForm = typeof secure_url === 'string' && /^https:\/\/res\.cloudinary\.com\//.test(secure_url)
    console.log(`[cloudinary-smoke] ${label}:`, JSON.stringify({ secure_url, public_id, resource_type, cdnForm }))
    // generateURL-equivalent CDN form check
    const generated = `https://res.cloudinary.com/${cloudName}/${resource_type}/upload/${public_id}`
    results.push({ label, ok: Boolean(public_id && secure_url && cdnForm), generated })
    if (public_id) created.push([public_id, resource_type ?? 'image'])
  } catch (e) {
    results.push({ label, ok: false, error: e?.message ?? String(e) })
    console.error(`[cloudinary-smoke] ${label} upload failed:`, e?.message ?? String(e))
  } finally {
    for (const [id, rt] of created) await destroySafe(id, rt)
  }
}

await run('image', png, 'smoke.png')
await run('raw-pdf', pdf, 'smoke.pdf')

const ok = results.every((r) => r.ok)
console.log('[cloudinary-smoke] result:', JSON.stringify({ ok, results }, null, 2))
if (!ok) process.exit(1)
