import type { SpotTag } from '@/types/domain'

export const SPOT_TAGS: readonly SpotTag[] = [
  '免费',
  '夜景',
  '美食',
  '人文古迹',
  '自然风光',
  '亲子',
  '摄影',
  '演出'
]

export const FILTER_TAGS: readonly SpotTag[] = ['免费', '夜景', '美食', '人文古迹']

export function isSpotTag(value: unknown): value is SpotTag {
  return typeof value === 'string' && (SPOT_TAGS as readonly string[]).includes(value)
}