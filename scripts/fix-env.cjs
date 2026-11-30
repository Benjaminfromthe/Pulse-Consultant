'use strict'
const fs = require('node:fs')
const path = require('node:path')
const file = path.join(__dirname, '..', '.env.local')
let lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
function getKey(k){ const m=lines.find(l=>new RegExp('^'+k+'=').test(l)); if(!m) return null; let v=m.slice(k.length+1); if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1); return v }
function setKey(k,v){ const re=new RegExp('^'+k+'='); const i=lines.findIndex(l=>re.test(l)); if(i>=0) lines[i]=k+'='+v; else lines.push(k+'='+v) }
const db = getKey('DATABASE_URL')
if(db){
  const u=new URL(db); u.searchParams.set('sslmode','require')
  // ensure pooler transaction port 6543 for runtime
  if(/pooler\.supabase\.com$/i.test(u.hostname) && u.port!=='6543') u.port='6543'
  setKey('DATABASE_URL', u.toString())
  // derive session-pooler DIRECT_URL (:5432) for DDL; fall back to existing DIRECT_URL
  if(/pooler\.supabase\.com$/i.test(u.hostname)){
    const d=new URL(u.toString()); d.port='5432'; d.searchParams.set('sslmode','require'); setKey('DIRECT_URL', d.toString())
  }
}
fs.writeFileSync(file, lines.join('\n'))
console.log('env-adjusted (no secrets printed)')
