/**
 * Returns the Company Profile PDF download URL.
 *
 * Architecture: unstructured binary media live on Cloudinary's CDN; Supabase is
 * PostgreSQL-only. The downloadable Pulse Consultant Company Profile PDF resolves
 * DIRECTLY to a Cloudinary `secure_url` (`raw/upload/...pdf`), NOT a Supabase
 * Storage bucket.
 *
 * Resolution order:
 *   1. `NEXT_PUBLIC_COMPANY_PROFILE_URL` — explicit Cloudinary `secure_url`
 *      (or any CDN URL) for the company-profile PDF, if set.
 *   2. Cloudinary `CLOUDINARY_CLOUD_NAME` (+ `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
 *      for client components) → constructed `https://res.cloudinary.com/<cloud>/raw/upload/pulse-consultant/company-profile/pulse-consultant-company-profile.pdf`.
 *   3. Static fallback `/pulse-consultant-company-profile.pdf` shipped in `/public`
 *      so the link still works in credential-free builds before the asset is
 *      uploaded to Cloudinary (Payload Media, `document` category).
 *
 * NOTE: Cloudinary Dashboard → Settings → Security → "Allow delivery of PDF and
 * ZIP files" must be checked, or PDF delivery returns 401.
 */
export function companyProfileUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_COMPANY_PROFILE_URL
  if (explicit) return explicit

  const cloud =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME
  if (cloud) {
    return `https://res.cloudinary.com/${cloud}/raw/upload/pulse-consultant/company-profile/pulse-consultant-company-profile.pdf`
  }

  return '/pulse-consultant-company-profile.pdf'
}
