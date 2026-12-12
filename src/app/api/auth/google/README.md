# Google OAuth Setup

## Required environment variables

Add these in Vercel → Project Settings → Environment Variables (and `.env.local` for local dev):

```
GOOGLE_CLIENT_ID=        # From Google Cloud Console → Credentials → OAuth 2.0 Client ID
GOOGLE_CLIENT_SECRET=    # From Google Cloud Console → Credentials → OAuth 2.0 Client Secret
PAYLOAD_SECRET=          # Same Payload signing secret used by email/password sessions
```

## Authorized Redirect URIs

In Google Cloud Console → APIs & Services → Credentials → your OAuth 2.0 Client ID,
add these to **Authorized redirect URIs**:

```
https://pulse-consultant.vercel.app/api/auth/google/callback
http://localhost:3000/api/auth/google/callback
```

## Flow

1. User clicks "Continue with Google" → GET /api/auth/google
2. Browser redirected to Google's OAuth consent screen
3. After consent → GET /api/auth/google/callback?code=...&state=...
4. Callback exchanges code for tokens, verifies Google's signed identity and
   verified email, finds/creates a Payload user, mints a Payload JWT with
   Payload's own session secret, sets an HTTP-only `payload-token` cookie, and
   redirects to a safe in-app `returnTo` destination (default `/`).

## Account linking

- If a user already has an email/password account, signing in with Google links
  the existing account by verified email without changing its role or password.
- New Google-authenticated users always start as `viewer` role.
- Admins can promote roles via /admin/collections/users.
