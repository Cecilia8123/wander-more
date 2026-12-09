import rawInline from '@/assets/data/cities.json'

export type DataSourceMode = 'inline' | 'fetch'

export function dataSourceMode(): DataSourceMode {
  return import.meta.env.VITE_DATA_SOURCE === 'fetch' ? 'fetch' : 'inline'
}

export async function loadCitiesRaw(): Promise<unknown> {
  if (dataSourceMode() === 'fetch') {
    const res = await fetch('/data/cities.json', { headers: { Accept: 'application/json' } })
    if (!res.ok) {
      throw new Error(`数据请求失败（${res.status}），请稍后重试`)
    }
    return (await res.json()) as unknown
  }
  return rawInline as unknown
}