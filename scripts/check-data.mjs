import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const dataPath = resolve(root, 'src/assets/data/cities.json')
const publicPath = resolve(root, 'public/data/cities.json')

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const TAGS = ['免费', '夜景', '美食', '人文古迹', '自然风光', '亲子', '摄影', '演出']
const DURATION_RE = /^(半天|1天|\d+(-\d+)?小时)$/

const errors = []
const warnings = []

function fail(id, reason) {
  errors.push(`${id}：${reason}`)
}

function warn(id, reason) {
  warnings.push(`${id}：${reason}`)
}

let payload
try {
  payload = JSON.parse(readFileSync(dataPath, 'utf8'))
} catch (error) {
  console.error(`[check:data] 无法读取 ${dataPath}：${error.message}`)
  process.exit(1)
}

if (!payload || !Array.isArray(payload.cities) || payload.cities.length === 0) {
  console.error('[check:data] cities 数组缺失或为空')
  process.exit(1)
}

const cityIds = new Set()
const spotIds = new Set()
const cityPositions = []

for (const city of payload.cities) {
  const cid = city?.id ?? '(无 id)'
  if (!city || !ID_RE.test(String(city.id ?? ''))) {
    fail(cid, 'id 不符合 kebab-case')
    continue
  }
  if (cityIds.has(city.id)) {
    fail(cid, '城市 id 重复')
    continue
  }
  cityIds.add(cid)

  for (const field of ['name', 'mapImg']) {
    if (!city[field] || typeof city[field] !== 'string') fail(cid, `缺少 ${field}`)
  }
  if (/^https?:/i.test(String(city.mapImg ?? ''))) fail(cid, 'mapImg 不得为外链')
  if (typeof city.mapAspectRatio !== 'number' || city.mapAspectRatio <= 0) {
    fail(cid, 'mapAspectRatio 非正数')
  }
  const cx = city.position?.x
  const cy = city.position?.y
  if (
    typeof cx !== 'number' ||
    typeof cy !== 'number' ||
    cx < 0 ||
    cx > 100 ||
    cy < 0 ||
    cy > 100
  ) {
    fail(cid, 'position 坐标越界')
  } else {
    cityPositions.push({ id: cid, x: cx, y: cy })
  }
  if (!Array.isArray(city.spotList) || city.spotList.length === 0) {
    fail(cid, 'spotList 为空')
    continue
  }
  if (city.spotList.length > 24) warn(cid, '景点超过 24 个，将被截断')

  const localSpots = []
  for (const spot of city.spotList) {
    const sid = spot?.id ?? '(无 id)'
    if (!spot || !ID_RE.test(String(spot.id ?? ''))) {
      fail(`${cid}/${sid}`, '景点 id 不符合 kebab-case')
      continue
    }
    if (spotIds.has(spot.id)) {
      fail(`${cid}/${sid}`, '景点 id 全局重复')
      continue
    }
    spotIds.add(spot.id)
    if (spot.cityId !== city.id) fail(`${cid}/${sid}`, 'cityId 与所属城市不一致')
    if (!spot.name) fail(`${cid}/${sid}`, '缺少名称')
    if (!/^assets\/img\//.test(String(spot.img ?? ''))) fail(`${cid}/${sid}`, 'img 路径不规范')
    if (!/^assets\/img\//.test(String(spot.miniImg ?? ''))) {
      fail(`${cid}/${sid}`, 'miniImg 路径不规范')
    }
    if (typeof spot.star !== 'number' || spot.star < 1 || spot.star > 5) {
      warn(`${cid}/${sid}`, 'star 不在 1–5')
    }
    if (!Array.isArray(spot.tags) || spot.tags.length === 0) {
      fail(`${cid}/${sid}`, 'tags 为空')
    } else {
      for (const tag of spot.tags) {
        if (!TAGS.includes(tag)) fail(`${cid}/${sid}`, `非法标签 ${tag}`)
      }
    }
    const summary = String(spot.summary ?? '')
    if (summary.length < 8 || summary.length > 40 || summary.includes('\n')) {
      warn(`${cid}/${sid}`, `summary 长度 ${summary.length} 不在 8–40`)
    }
    const desc = String(spot.desc ?? '')
    if (desc.length < 20 || desc.length > 600 || desc.split('\n').length > 5) {
      warn(`${cid}/${sid}`, `desc 长度 ${desc.length} 或段落数超限`)
    }
    if (!DURATION_RE.test(String(spot.duration ?? ''))) {
      warn(`${cid}/${sid}`, `duration 格式不规范：${spot.duration}`)
    }
    if (spot.needTicket === true && /免费|无需购票/.test(String(spot.ticketNote ?? ''))) {
      warn(`${cid}/${sid}`, 'ticketNote 与 needTicket 矛盾')
    }
    if (/TODO|待补充|测试/i.test(summary + desc)) warn(`${cid}/${sid}`, '文案含占位词')
    const px = spot.position?.x
    const py = spot.position?.y
    if (typeof px !== 'number' || typeof py !== 'number' || px < 0 || px > 100 || py < 0 || py > 100) {
      fail(`${cid}/${sid}`, 'position 坐标越界')
    } else {
      localSpots.push({ id: spot.id, x: px, y: py })
    }
  }

  for (let i = 0; i < localSpots.length; i += 1) {
    for (let j = i + 1; j < localSpots.length; j += 1) {
      const a = localSpots[i]
      const b = localSpots[j]
      const dist = Math.hypot(((a.x - b.x) / 100) * 1440, ((a.y - b.y) / 100) * 960)
      if (dist < 60) warn(cid, `${a.id} 与 ${b.id} 点位间距 ${Math.round(dist)}px < 60px`)
    }
  }
}

for (let i = 0; i < cityPositions.length; i += 1) {
  for (let j = i + 1; j < cityPositions.length; j += 1) {
    const a = cityPositions[i]
    const b = cityPositions[j]
    const dist = Math.hypot(((a.x - b.x) / 100) * 1440, ((a.y - b.y) / 100) * 1080)
    if (dist < 24) warn('cities', `${a.id} 与 ${b.id} 城市标记过近（${Math.round(dist)}px）`)
  }
}

try {
  const publicJson = readFileSync(publicPath, 'utf8')
  const inlineJson = readFileSync(dataPath, 'utf8')
  if (JSON.stringify(JSON.parse(publicJson)) !== JSON.stringify(JSON.parse(inlineJson))) {
    warn('public/data/cities.json', '与 src 内联数据不一致')
  }
} catch {
  warn('public/data/cities.json', '缺失或不可解析（fetch 模式会失败）')
}

const spotTotal = spotIds.size
console.log(`[check:data] 城市 ${cityIds.size} / 景点 ${spotTotal} / warn ${warnings.length} / error ${errors.length}`)
for (const message of warnings) console.log(`  warn  ${message}`)
for (const message of errors) console.error(`  error ${message}`)

if (errors.length > 0) process.exit(1)