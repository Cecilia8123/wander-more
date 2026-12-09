const collator = new Intl.Collator('zh-Hans-CN', { numeric: true, sensitivity: 'base' })

export function normalizeKeyword(input: string): string {
  return input.normalize('NFKC').trim().toLocaleLowerCase('zh-Hans-CN')
}

export function countGraphemes(input: string): number {
  const segmenter = (Intl as unknown as { Segmenter?: new (locale?: string, options?: object) => { segment: (s: string) => Iterable<unknown> } })
    .Segmenter
  if (segmenter) {
    const seg = new segmenter('zh-Hans-CN', { granularity: 'grapheme' })
    return Array.from(seg.segment(input)).length
  }
  return Array.from(input).length
}

export interface HighlightSegment {
  text: string
  match: boolean
}

export function highlightSegments(text: string, keyword: string): HighlightSegment[] {
  const needle = normalizeKeyword(keyword)
  if (!needle) return [{ text, match: false }]
  const haystack = text.normalize('NFKC')
  const lower = haystack.toLocaleLowerCase('zh-Hans-CN')
  const parts: HighlightSegment[] = []
  let cursor = 0
  let index = lower.indexOf(needle)
  while (index !== -1) {
    if (index > cursor) parts.push({ text: haystack.slice(cursor, index), match: false })
    parts.push({ text: haystack.slice(index, index + needle.length), match: true })
    cursor = index + needle.length
    index = lower.indexOf(needle, cursor)
  }
  if (cursor < haystack.length) parts.push({ text: haystack.slice(cursor), match: false })
  return parts.length > 0 ? parts : [{ text, match: false }]
}

export function compareName(a: string, b: string): number {
  return collator.compare(a, b)
}

export function sortByName<T extends { name: string }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => compareName(a.name, b.name))
}

export function hashString(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}