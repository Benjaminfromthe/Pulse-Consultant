'use strict'
// @next/env shim: real CJS module re-exported WITH `default` for tsx ESM consumers.
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const real=require(path.join(root,'node_modules','@next','env','dist','index.js'))
const out=Object.assign({},real,{default:real,__esModule:true})
module.exports=out
