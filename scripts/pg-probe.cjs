'use strict'
const { Client } = require('pg')
const fs = require('node:fs')
function parse(v){try{return new URL(v)}catch{return null}}
async function test(name, cs){
  if(!cs) return {name, ok:false, reason:'unset'}
  const c = new Client({ connectionString: cs, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 })
  try { await c.connect(); await c.query('SELECT 1'); await c.end(); return {name, ok:true} }
  catch(e){ try{await c.end()}catch{} return {name, ok:false, code:e.code||null, reason:String(e.message||e).slice(0,120)} }
}
;(async()=>{
  const env={}
  try{for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);if(!m)continue;let v=m[2];if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);env[m[1]]=v}}catch{}
  const du = parse(env.DATABASE_URL||'')
  let sessionPooler=null
  if(du && /pooler\.supabase\.com$/i.test(du.hostname)){
    const u=new URL(env.DATABASE_URL); u.port='5432'; u.searchParams.set('sslmode','require'); sessionPooler=u.toString()
  }
  const a = await test('DATABASE_URL_6543', env.DATABASE_URL)
  const b = await test('DIRECT_URL_5432', env.DIRECT_URL)
  const c = await test('DERIVED_session_pooler_5432', sessionPooler)
  console.log(JSON.stringify([a,b,c],null,2))
})()
