const modules = import.meta.glob('/src/assets/img/**/*.{webp,jpg,png,svg}', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>

const cache = new Map<string, string>()

export function resolveAsset(relPath: string | undefined): string {
  if (!relPath) return ''
  const cached = cache.get(relPath)
  if (cached !== undefined) return cached
  const key = `/src/${relPath.replace(/^\/+/, '')}`
  const url = modules[key] ?? ''
  if (!url && import.meta.env.DEV) {
    console.warn('[assets] 图片资源未找到：' + relPath)
  }
  cache.set(relPath, url)
  return url
}