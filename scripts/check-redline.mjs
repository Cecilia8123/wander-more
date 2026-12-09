import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = process.cwd()
const scanRoots = ['src/views', 'src/components']
const findings = []

const RULES = [
  { re: /\blocalStorage\b/, message: '组件/视图不得直接使用 localStorage，请走 useUserStore' },
  { re: /import\s+[^;]*from\s+['"][^'"]*\.json['"]/, message: '视图/组件不得直接导入 JSON，请走 useDataStore' },
  { re: /v-html/, message: '禁止 v-html（XSS 风险）' },
  { re: /:\s*any\b/, message: '禁止显式 any' },
  { re: /as\s+any\b/, message: '禁止 as any' },
  { re: /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/, message: '禁止硬编码 16 进制色值，请使用令牌变量' },
  { re: /\balert\s*\(/, message: '禁止原生 alert' },
  { re: /\bconfirm\s*\(/, message: '禁止原生 confirm' }
]

function walk(dir) {
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return
  }
  for (const name of entries) {
    const full = join(dir, name)
    const info = statSync(full)
    if (info.isDirectory()) {
      walk(full)
      continue
    }
    if (!/\.(vue|ts)$/.test(name)) continue
    const text = readFileSync(full, 'utf8')
    const lines = text.split(/\r?\n/)
    lines.forEach((line, index) => {
      if (/^\s*(\/\/|\/\*|\*)/.test(line)) return
      for (const rule of RULES) {
        if (rule.re.test(line)) {
          findings.push({
            file: relative(root, full).replace(/\\/g, '/'),
            line: index + 1,
            rule: rule.message,
            text: line.trim().slice(0, 120)
          })
        }
      }
    })
  }
}

for (const dir of scanRoots) walk(resolve(root, dir))

if (findings.length === 0) {
  console.log('[check:redline] 通过：未发现红线问题')
  process.exit(0)
}

console.error(`[check:redline] 发现 ${findings.length} 处问题：`)
for (const item of findings) {
  console.error(`  ${item.file}:${item.line}  ${item.rule}\n    ${item.text}`)
}
process.exit(1)