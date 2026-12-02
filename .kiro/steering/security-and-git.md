# Pulse Consultant Ltd — Security & Git Guardrails

## Absolute Rules — Never Violate

### Secrets & Credentials

1. **Never read, print, log, display, or stage the contents of any `.env*` file** — including `.env.local`, `.env`, `.env.production`, `.env.example.local`, or any file matching `.env.*`.
2. **Never echo, interpolate, or reference the values of these env vars** in output, logs, commits, or code comments:
   - `DATABASE_URL`, `DIRECT_URL`, `DATABASE_URI` (Supabase connection strings)
   - `PAYLOAD_SECRET`
   - `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `RESEND_API_KEY`
   - `TURNSTILE_SECRET_KEY`
   - Any password, token, or key appearing in connection strings
3. **If a secret appears in a file being read for debugging** (e.g. a config file, a script output), redact it immediately — do not reproduce it in any response.
4. **Never hardcode credentials** in source files, comments, or scripts. All sensitive values come exclusively from `process.env.*` at runtime.
5. **`.env.local` is gitignored** and must stay that way. Never stage it, never suggest removing it from `.gitignore`.
6. **`.env.example` is the only env file safe to read and commit.** It must contain only placeholder values, never real credentials.

---

## Git Workflow

### Before Every Commit

Always run these in order:

```powershell
# 1. Check working tree — confirm only intended files are staged
git status

# 2. Review the diff — confirm no secrets, no .env files, no debug logs with credentials
git diff --staged

# 3. Confirm .env files are NOT in the staged set
# If any .env* appears in `git status`, unstage immediately:
git restore --staged .env.local
```

### Commit Message Convention

Use **Conventional Commits** format:

```
<type>(<scope>): <short imperative summary>

[optional body]
[optional footer]
```

**Types:**
- `feat` — new feature or behavior
- `fix` — bug fix
- `chore` — maintenance (deps, config, scripts, steering files)
- `docs` — documentation only
- `refactor` — code change without behavior change
- `style` — formatting, CSS, visual changes
- `test` — test additions or changes
- `perf` — performance improvement
- `ci` — CI/CD pipeline changes
- `revert` — reverts a previous commit

**Scopes** (use the most specific one):
- `admin`, `api`, `cms`, `db`, `media`, `cloudinary`, `auth`, `access`
- `ui`, `layout`, `header`, `footer`, `page`
- `about`, `contact`, `services`, `industries`, `projects`, `team`, `insights`
- `collections`, `payload`, `storage`, `i18n`, `seo`
- `deps`, `config`, `scripts`, `steering`

**Examples:**
```
feat(media): add Cloudinary category-based folder routing
fix(admin): pass configPromise to RootLayout — resolves useConfig context error
chore(steering): add tech-stack and security-and-git steering files
fix(db): strip sslmode from DSN for Vercel pg v8 compatibility
refactor(access): consolidate isAdminOrEditor with role null-safety
```

### Push Convention

```powershell
# Always push to master — Vercel auto-deploys from master
$env:GCM_INTERACTIVE="false"
$env:GIT_TERMINAL_PROMPT="0"
git push origin master
```

The `GCM_INTERACTIVE=false` + `GIT_TERMINAL_PROMPT=0` flags prevent the Windows Git Credential Manager from hanging in non-interactive sessions. The push output will show `fatal: Cannot prompt...` as a harmless stderr line before succeeding — this is expected and not an error.

---

## Code Safety Rules

### Database

- Never construct raw SQL with string interpolation of user input — use parameterised queries (`$1`, `$2`).
- Scripts that touch the DB (`scripts/*.cjs`) must use `DIRECT_URL` (port 5432) for DDL/migrations, and `DATABASE_URL` (port 6543 pooler) for runtime queries. Never swap these at runtime.
- `PAYLOAD_DB_PUSH=true` is a **one-time bootstrap flag only**. It must be unset (empty or absent) in all deployed environments after the initial schema push.
- Never run `scripts/schema-push.cjs` on a production database without a confirmed backup.

### Payload CMS

- The `Inquiries` collection has `create: () => false` on its REST access. Contact form submissions go through `src/app/actions/submitInquiry.ts` with `overrideAccess: true` via the Payload Local API — this is intentional and correct. Do not change `create: () => false` without also updating the Server Action.
- `CaseStudies` have an `isApprovedForPublic` gate. The collection-level access function enforces this — never bypass it in page-level queries without explicit client approval.
- `configPromise` (the Promise form of the Payload config) must be used in `(payload)` route files, not the raw config object.

### Cloudinary

- `CLOUDINARY_API_SECRET` is **server-only** — never import `src/lib/storage.ts` in a `'use client'` component.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is the only Cloudinary value safe for client-side code.
- Never log `cloudinary.config()` output — it contains the api_secret.

### TypeScript

- Maintain `strict: true`. Do not add `// @ts-ignore` or `// @ts-expect-error` to suppress errors — fix them properly.
- Use `Record<string, unknown>` casts over Payload-generated types in client components (Payload types must not be imported in `'use client'` files).
- Do not import from `@/payload-types` in any client component.

---

## File Handling Rules

| Path pattern | Rule |
|---|---|
| `.env*` (except `.env.example`) | Never read, never stage, never print contents |
| `src/lib/storage.ts` | Server-only — never import in client components |
| `src/app/actions/*.ts` | Must have `'use server'` at file top |
| `src/app/(payload)/serverFunctions.ts` | Must have `'use server'`; wraps `handleServerFunctions` |
| `scripts/*.cjs` | Diagnostic/maintenance only — never auto-run on prod without review |
| `src/migrations/` | Track in git; never manually edit generated migration files |

---

## What to Verify Before Any Deployment

1. `npm run build` exits 0 with no TypeScript errors
2. `git status` shows clean working tree (no untracked `.env*`)
3. `PAYLOAD_DB_PUSH` is not set (or is explicitly empty) in Vercel env vars
4. Vercel env vars include `DATABASE_URL` (pooler 6543), `PAYLOAD_SECRET`, all `CLOUDINARY_*`, `RESEND_API_KEY`, `NEXT_PUBLIC_SERVER_URL`
5. After first deploy: confirm `/admin` loads and the first-user prompt appears (or existing admin can log in)

---

## Incident Response

If a secret is accidentally committed:
1. **Do not push** if not yet pushed. Run `git reset HEAD~1` and `git checkout -- .env.local`.
2. If already pushed: immediately rotate the exposed credential (Supabase DB password, Cloudinary API key, etc.), then remove from git history with `git filter-branch` or `gh secret set` as appropriate.
3. Never try to "fix" a leaked secret by pushing a second commit that removes it — the git history already contains it. Rotation is the only safe remediation.
