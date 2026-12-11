'use strict'
// Loader that applies the @next/env shim and then runs the banking pivot seed
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')

const root = path.resolve(__dirname, '..')
const shim = path.join(root, 'scripts', 'next-env.cjs')

// Apply the @next/env shim so tsx can import payload config
try {
  const orig = Module._resolveFilename
  Module._resolveFilename = function (request, ...args) {
    if (request === '@next/env') return shim
    return orig.call(this, request, ...args)
  }
} catch {}

try {
  const m = require(shim)
  const { loadEnvConfig } = m.default || m
  if (typeof loadEnvConfig === 'function') {
    loadEnvConfig(root, process.env.NODE_ENV !== 'production')
  }
} catch {}

// Register tsx CJS transform
try {
  const tsxCjs = require('tsx/cjs')
  if (tsxCjs && typeof tsxCjs.register === 'function') tsxCjs.register()
} catch {}

// Run the seed
require(path.join(root, 'scripts', 'seed-banking-pivot.ts'))
