import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = process.cwd()
const dist = resolve(root, 'dist')

const LIMITS = {
  js: 300 * 1024,
  css: 60 * 1024,
  image: 400 * 1024
}

if (!existsSync(dist)) {
  console.log('[check:budget] dist 不存在，先运行 npm run build 再检查')
  process.exit(0)
}

const totals = { js: 0, css: 0 }
const oversized = []

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const info = statSync(full)
    if (info.isDirectory()) {
      walk(full)
      continue
    }
    if (/\.(js|css)$/.test(name)) {
      const gz = gzipSync(readFileSync(full)).length
      if (name.endsWith('.js')) totals.js += gz
      else totals.css += gz
    } else if (/\.(webp|jpg|jpeg|png|svg)$/.test(name)) {
      if (info.size > LIMITS.image) {
        oversized.push(`${relative(root, full)} ${(info.size / 1024).toFixed(0)}KB`)
      }
    }
  }
}

walk(dist)

const kb = (bytes) => `${(bytes / 1024).toFixed(1)}KB`
const problems = []
if (totals.js > LIMITS.js) problems.push(`JS gzip ${kb(totals.js)} 超过 ${kb(LIMITS.js)}`)
if (totals.css > LIMITS.css) problems.push(`CSS gzip ${kb(totals.css)} 超过 ${kb(LIMITS.css)}`)
if (oversized.length > 0) problems.push(`图片超限：${oversized.join(', ')}`)

console.log(`[check:budget] JS gzip ${kb(totals.js)} / ${kb(LIMITS.js)}`)
console.log(`[check:budget] CSS gzip ${kb(totals.css)} / ${kb(LIMITS.css)}`)

if (problems.length > 0) {
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}

console.log('[check:budget] 通过')