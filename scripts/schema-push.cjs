/**
 * Path A schema push (no hang, no secrets printed).
 *
 * Spawns `npm run dev` with DATABASE_URL = DIRECT_URL + PAYLOAD_DB_PUSH=true,
 * waits for Next "Ready", pings /admin once so Payload `@payloadcms/db-postgres`
 * `push` creates/syncs all tables in Supabase PostgreSQL, then kills the child
 * process tree. Reset PAYLOAD_DB_PUSH afterwards. Caller resets DATABASE_URL to
 * the 6543 pooler for runtime/seed.
 */
const { spawn, execSync } = require('node:child_process')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')

function readEnvFile(file) {
  const out = {}
  try {
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (!m) continue
      let v = m[2]
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
      out[m[1]] = v
    }
  } catch {}
  return out
}

const fileEnv = readEnvFile(path.join(root, '.env.local'))
const direct = (process.env.DIRECT_URL || fileEnv.DIRECT_URL || '').trim()
const port = process.env.PORT || '3000'

if (!direct) { console.error('[schema-push] DIRECT_URL not set; abort.'); process.exit(1) }

const env = { ...process.env, ...fileEnv, DATABASE_URL: direct, PAYLOAD_DB_PUSH: 'true', PORT: port }

const child = spawn('npm', ['run', 'dev', '--', '--port', String(port)], {
  cwd: root, env, shell: true, stdio: ['ignore', 'pipe', 'pipe'],
})

let triggered = false
let done = false

function redact(s) { return s.replace(/(postgres(?:ql)?:\/\/[^\s"']+)/gi, '<redacted-connection-string>') }

function ping() {
  const req = http.get(`http://127.0.0.1:${port}/admin`, (res) => {
    res.resume()
    res.on('end', () => setTimeout(finish, 12000)) // allow schema push to settle
  })
  req.on('error', () => setTimeout(finish, 12000))
  req.setTimeout(20000, () => { req.destroy(); setTimeout(finish, 6000) })
}

function onData(d) {
  const s = d.toString()
  process.stdout.write(redact(s))
  if (!triggered && /(Ready in|Local:|Pulling schema)/i.test(s)) { triggered = true; setTimeout(ping, 2500) }
}
child.stdout.on('data', onData)
child.stderr.on('data', onData)

function finish() {
  if (done) return
  done = true
  try {
    if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' })
    else child.kill('SIGKILL')
  } catch {}
  console.log('[schema-push] killed child; PAYLOAD_DB_PUSH caller should reset to empty.')
  process.exit(0)
}

setTimeout(finish, 90000) // hard 90s cap (never 600s hang)
