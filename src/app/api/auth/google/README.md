# Google OAuth Setup

## Required environment variables

Add these in Vercel → Project Settings → Environment Variables (and `.env.local` for local dev):

```
GOOGLE_CLIENT_ID=        # From Google Cloud Console → Credentials → OAuth 2.0 Client ID
GOOGLE_CLIENT_SECRET=    # From Google Cloud Console → Credentials → OAuth 2.0 Client Secret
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
4. Callback exchanges code for tokens, finds/creates Payload user (role: viewer),
   mints a Payload JWT, sets payload-token cookie, redirects to /account

## Account linking

- If a user already has an email/password account, signing in with Google links
  their Google ID to the existing account without changing their role or password.
- New Google-authenticated users always start as `viewer` role.
- Admins can promote roles via /admin/collections/users.
