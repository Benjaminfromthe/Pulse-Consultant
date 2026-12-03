/**
 * Returns the Company Profile PDF download URL.
 *
 * Resolution order:
 *   1. `NEXT_PUBLIC_COMPANY_PROFILE_URL` — set this in Vercel env vars to the
 *      exact Cloudinary `secure_url` returned after uploading the PDF through
 *      Payload Admin → Media (category: "Document").
 *      e.g. https://res.cloudinary.com/<cloud>/raw/upload/pulse-consultant/document/<filename>.pdf
 *
 *   2. Static fallback `/pulse-consultant-company-profile.pdf` — the placeholder
 *      file shipped in `/public/`. Always works in local dev and before the real
 *      PDF is uploaded to Cloudinary.
 *
 * HOW TO ACTIVATE THE CLOUDINARY URL:
 *   a. Go to /admin/collections/media → Create New
 *   b. Upload the PDF, set Alt Text, set Media Category = "Document", click Save
 *   c. Open the saved Media record → copy the URL field value
 *   d. In Vercel → Settings → Environment Variables, add:
 *        NEXT_PUBLIC_COMPANY_PROFILE_URL = <copied Cloudinary URL>
 *   e. Redeploy (Vercel auto-redeploys on the next push, or trigger manually)
 *
 * NOTE: Cloudinary Dashboard → Settings → Security →
 *   "Allow delivery of PDF and ZIP files" must be enabled, or PDF delivery returns 401.
 *
 * We deliberately do NOT construct a guessed Cloudinary URL from the cloud name
 * because the actual `public_id` (folder + filename) is determined at upload time
 * and cannot be reliably predicted without reading it from the Payload Media record.
 */
export function companyProfileUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_COMPANY_PROFILE_URL
  if (explicit && explicit.trim().length > 0) return explicit.trim()

  // Static fallback — always present, never 404s
  return '/pulse-consultant-company-profile.pdf'
}
