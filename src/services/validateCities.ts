import { DESC_MAX, DESC_MIN, ID_PATTERN, SUMMARY_MAX, SUMMARY_MIN } from '@/constants/limits'
import { SPOT_TAGS } from '@/constants/tags'
import type { CityItem, MapPosition, SpotItem, StarLevel } from '@/types/domain'
import { resolveAsset } from './assets'

const DURATION_RE = /^(半天|1天|\d+(-\d+)?小时)$/

export interface ValidationResult {
  cities: CityItem[]
  errors: string[]
  warnings: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function isValidPosition(value: unknown): value is MapPosition {
  if (!isRecord(value)) return false
  const { x, y } = value
  return (
    typeof x === 'number' &&
    typeof y === 'number' &&
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    x >= 0 &&
    x <= 100 &&
    y >= 0 &&
    y <= 100
  )
}

function clampStar(value: unknown): StarLevel {
  const n = typeof value === 'number' ? Math.round(value) : 0
  if (n >= 1 && n <= 5) return n as StarLevel
  return 1
}

function normalizeTags(value: unknown, errors: string[], spotId: string): SpotItem['tags'] {
  if (!Array.isArray(value)) {
    errors.push(`景点 ${spotId} 的 tags 不是数组，已跳过`)
    return []
  }
  const tags = value.filter(
    (t): t is SpotItem['tags'][number] =>
      typeof t === 'string' && (SPOT_TAGS as readonly string[]).includes(t)
  )
  if (tags.length === 0) {
    errors.push(`景点 ${spotId} 没有合法标签，已跳过`)
    return []
  }
  return tags.slice(0, 5)
}

function validateSpot(
  raw: unknown,
  cityId: string,
  seenIds: Set<string>,
  errors: string[],
  warnings: string[]
): SpotItem | null {
  if (!isRecord(raw)) return null
  const id = asString(raw.id)
  const name = asString(raw.name)
  if (!id || !ID_PATTERN.test(id)) {
    errors.push(`景点 id 不合法：${id || '(空)'}`)
    return null
  }
  if (seenIds.has(id)) {
    errors.push(`景点 id 重复：${id}`)
    return null
  }
  if (!name) {
    errors.push(`景点 ${id} 缺少名称`)
    return null
  }
  if (asString(raw.cityId) !== cityId) {
    errors.push(`景点 ${id} 的 cityId 与所属城市不一致`)
    return null
  }
  if (!isValidPosition(raw.position)) {
    errors.push(`景点 ${id} 坐标越界或缺失`)
    return null
  }
  const img = asString(raw.img)
  const miniImg = asString(raw.miniImg) || img
  if (!img || /^https?:/i.test(img)) {
    errors.push(`景点 ${id} 的图片路径不合法（不得为外链）`)
    return null
  }
  const tags = normalizeTags(raw.tags, errors, id)
  if (tags.length === 0) return null

  const summary = asString(raw.summary)
  const desc = asString(raw.desc)
  const duration = asString(raw.duration)
  if (summary.length < SUMMARY_MIN || summary.length > SUMMARY_MAX || summary.includes('\n')) {
    warnings.push(`景点 ${id} 的 summary 长度不在 ${SUMMARY_MIN}–${SUMMARY_MAX} 之间`)
  }
  if (desc.length < DESC_MIN || desc.length > DESC_MAX || desc.split('\n').length > 5) {
    warnings.push(`景点 ${id} 的 desc 长度或段落数超限`)
  }
  if (!DURATION_RE.test(duration)) {
    warnings.push(`景点 ${id} 的 duration 格式不规范：${duration}`)
  }
  if (raw.needTicket === true && /免费|无需购票/.test(asString(raw.ticketNote))) {
    warnings.push(`景点 ${id} 的 ticketNote 与 needTicket 矛盾`)
  }
  if (/TODO|待补充|测试/i.test(summary + desc)) {
    warnings.push(`景点 ${id} 的文案含占位词`)
  }

  seenIds.add(id)
  const ticketNote = asString(raw.ticketNote)
  return {
    id,
    cityId,
    name,
    summary,
    desc,
    star: clampStar(raw.star),
    needTicket: raw.needTicket === true,
    ...(ticketNote ? { ticketNote } : {}),
    duration,
    tags,
    img: resolveAsset(img),
    miniImg: resolveAsset(miniImg),
    position: { x: Number(raw.position.x), y: Number(raw.position.y) }
  }
}

export function validateCities(raw: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const cities: CityItem[] = []

  if (!isRecord(raw) || !Array.isArray(raw.cities)) {
    throw new Error('数据格式异常：缺少 cities 数组')
  }
  if (raw.cities.length === 0) {
    throw new Error('数据为空：至少需要一个城市')
  }

  const cityIds = new Set<string>()
  const spotIds = new Set<string>()

  for (const rawCity of raw.cities) {
    if (!isRecord(rawCity)) {
      errors.push('城市条目不是对象，已跳过')
      continue
    }
    const id = asString(rawCity.id)
    const name = asString(rawCity.name)
    if (!ID_PATTERN.test(id)) {
      errors.push(`城市 id 不合法：${id || '(空)'}`)
      continue
    }
    if (cityIds.has(id)) {
      errors.push(`城市 id 重复：${id}`)
      continue
    }
    const mapImg = asString(rawCity.mapImg)
    const ratio = rawCity.mapAspectRatio
    if (!mapImg || /^https?:/i.test(mapImg)) {
      errors.push(`城市 ${id} 的底图路径不合法`)
      continue
    }
    if (typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio <= 0) {
      errors.push(`城市 ${id} 的 mapAspectRatio 不合法`)
      continue
    }
    if (!isValidPosition(rawCity.position)) {
      errors.push(`城市 ${id} 坐标越界或缺失`)
      continue
    }
    if (!Array.isArray(rawCity.spotList) || rawCity.spotList.length === 0) {
      errors.push(`城市 ${id} 没有景点，已跳过`)
      continue
    }
    if (rawCity.spotList.length > 24) {
      warnings.push(`城市 ${id} 景点超过 24 个，已截断`)
    }

    const spotList: SpotItem[] = []
    for (const rawSpot of rawCity.spotList.slice(0, 24)) {
      const spot = validateSpot(rawSpot, id, spotIds, errors, warnings)
      if (spot) spotList.push(spot)
    }
    if (spotList.length === 0) {
      errors.push(`城市 ${id} 没有合法景点，已跳过`)
      continue
    }

    cityIds.add(id)
    const slogan = asString(rawCity.slogan)
    const intro = asString(rawCity.intro)
    const thumbRaw = asString(rawCity.thumb)
    const thumb = thumbRaw && !/^https?:/i.test(thumbRaw) ? resolveAsset(thumbRaw) : ''
    cities.push({
      id,
      name,
      ...(slogan ? { slogan } : {}),
      ...(intro ? { intro } : {}),
      ...(thumb ? { thumb } : {}),
      mapImg: resolveAsset(mapImg),
      mapAspectRatio: ratio,
      position: { x: Number(rawCity.position.x), y: Number(rawCity.position.y) },
      spotList
    })
  }

  if (cities.length === 0) {
    throw new Error('没有可用的城市数据')
  }

  if (import.meta.env.DEV) {
    for (const message of warnings) console.warn('[data] ' + message)
    for (const message of errors) console.warn('[data] ' + message)
  }

  return { cities, errors, warnings }
}