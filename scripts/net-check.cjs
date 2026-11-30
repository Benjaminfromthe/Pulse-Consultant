'use strict'
const dns = require('node:dns').promises
const fs = require('node:fs')
function parse(v){try{return new URL(v)}catch{return null}}
function kind(u){
  if(!u) return {kind:'unset'}
  const h=u.hostname||''; const port=u.port||'5432'
  let k='other'
  if(/pooler\.supabase\.com$/i.test(h)) k='supabase-pooler'
  else if(/^db\..*\.supabase\.co$/i.test(h)) k='supabase-direct-db'
  else if(/supabase\.co$/i.test(h)) k='supabase'
  return {kind:k, port, sslmode:u.searchParams.get('sslmode')||null, user_set:!!u.username, password_set:!!u.password, db_set:!!u.pathname&&u.pathname.length>1}
}
async function lookup(host){try{const a=await dns.lookup(host,{all:true});return {resolves:true,families:[...new Set(a.map(x=>x.family))],count:a.length}}catch(e){return {resolves:false,code:e.code||e.message}}}
;(async()=>{
  const env={}
  try{for(const line of fs.readFileSync('.env.local','utf8').split(/\r?\n/)){const m=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);if(!m)continue;let v=m[2];if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);env[m[1]]=v}}catch{}
  const du=parse(env.DATABASE_URL||''); const xu=parse(env.DIRECT_URL||'')
  const out={
    DATABASE_URL:{set:!!env.DATABASE_URL,info:kind(du),dns:du?await lookup(du.hostname):null},
    DIRECT_URL:{set:!!env.DIRECT_URL,info:kind(xu),dns:xu?await lookup(xu.hostname):null},
    PAYLOAD_SECRET_set:!!env.PAYLOAD_SECRET
  }
  console.log(JSON.stringify(out,null,2))
})()
