'use strict'
const fs=require('node:fs');const path=require('node:path');const Module=require('node:module')
const root=path.resolve(__dirname,'..')
const shim=path.join(root,'scripts','next-env.cjs')
// alias @next/env -> committed shim (adds `default`) for tsx ESM interop, without touching npx payload
try{const orig=Module._resolveFilename;Module._resolveFilename=function(request,...args){if(request==='@next/env')return shim;return orig.call(this,request,...args)}}catch{}
try{const m=require(shim);const {loadEnvConfig}=m.default||m;if(typeof loadEnvConfig==='function')loadEnvConfig(root,process.env.NODE_ENV!=='production')}catch{}
try{const tsxCjs=require('tsx/cjs');if(tsxCjs&&typeof tsxCjs.register==='function')tsxCjs.register()}catch{}
require(path.join(root,'src','scripts','seed.ts'))
