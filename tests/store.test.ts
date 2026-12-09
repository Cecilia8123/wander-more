import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useDataStore } from '@/stores/useDataStore'
import { useUserStore } from '@/stores/useUserStore'
import { MSG } from '@/constants/messages'
import { copyText } from '@/composables/useClipboard'
import { normalizeKeyword, highlightSegments, countGraphemes } from '@/services/text'
import { isRealDate, validateNickname, validatePhone } from '@/services/validators'
import { toTicketVM } from '@/services/ticket'
import { parsePayload, STORAGE_KEY } from '@/services/storage'

beforeEach(async () => {
  window.localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  await useDataStore().load()
})

describe('用户仓库', () => {
  it('收藏是幂等的，连点两次回到初始', () => {
    const user = useUserStore()
    user.toggleFavorite('xihu')
    expect(user.isFavorite('xihu')).toBe(true)
    user.toggleFavorite('xihu')
    expect(user.isFavorite('xihu')).toBe(false)
    expect(user.favoriteIds.length).toBe(0)
  })

  it('打卡去重并置顶', () => {
    const user = useUserStore()
    user.recordVisit('xihu')
    user.recordVisit('lingyinsi')
    user.recordVisit('xihu')
    expect(user.visitIds).toEqual(['xihu', 'lingyinsi'])
  })

  it('退出登录保留收藏与打卡', () => {
    const user = useUserStore()
    user.login('小拾')
    user.toggleFavorite('xihu')
    user.logout()
    expect(user.isLoggedIn).toBe(false)
    expect(user.isFavorite('xihu')).toBe(true)
  })

  it('保存行程：新建 +1，同 id 覆盖不增长', () => {
    const user = useUserStore()
    const base = {
      theme: '杭州两日',
      startDate: '2026-12-01',
      endDate: '2026-12-02',
      schedules: [{ id: 's1', date: '2026-12-01', place: '西湖', plan: '环湖', stay: '', note: '' }],
      pendingSpotIds: ['xihu']
    }
    const first = user.saveJourney(base)
    expect(user.journeys.length).toBe(1)
    user.saveJourney({ ...base, id: first.id, theme: '杭州三日' })
    expect(user.journeys.length).toBe(1)
    expect(user.journeys[0]?.theme).toBe('杭州三日')
  })

  it('存储中不出现手机号', () => {
    const user = useUserStore()
    user.login('小拾')
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? ''
    expect(raw).not.toMatch(/1[3-9]\d{9}/)
  })
})

describe('数据仓库与搜索', () => {
  it('5 城 40 景点，索引与扁平列表一致', () => {
    const data = useDataStore()
    expect(data.cities.length).toBe(5)
    expect(data.flatSpots.length).toBe(40)
    expect(data.spotById('xihu')?.name).toBe('西湖')
    expect(data.spotsOfCity('hangzhou').length).toBe(6)
    expect(data.spotById('not-exist')).toBeUndefined()
  })

  it('关键词只在 name/tags/summary 命中，desc 不参与', () => {
    const data = useDataStore()
    const xihu = data.spotById('xihu')
    expect(xihu?.desc).toContain('断桥')
    const needle = '断桥'
    const hit = data.flatSpots.filter((spot) =>
      normalizeKeyword(spot.name + spot.tags.join('') + spot.summary).includes(normalizeKeyword(needle))
    )
    expect(hit.length).toBe(0)
  })

  it('高亮片段不产生 HTML', () => {
    const segments = highlightSegments('西湖与西湖', '西湖')
    expect(segments.filter((item) => item.match).length).toBe(2)
    expect(segments.map((item) => item.text).join('')).toBe('西湖与西湖')
  })
})

describe('校验与格式化', () => {
  it('昵称边界', () => {
    expect(validateNickname('小拾')).toBeNull()
    expect(validateNickname('  ')).toBe(MSG.nicknameBlank)
    expect(validateNickname('拾')).toBe(MSG.nicknameRequired)
    expect(validateNickname('一二三四五六七八九十一二三')).toBe(MSG.nicknameRequired)
    expect(validateNickname('🙂🙂')).toBeNull()
    expect(countGraphemes('🙂🙂')).toBe(2)
  })

  it('手机号校验', () => {
    expect(validatePhone('13800138000')).toBeNull()
    expect(validatePhone('12345')).toBe(MSG.phoneInvalid)
    expect(validatePhone('')).toBe(MSG.phoneRequired)
  })

  it('真实日期校验', () => {
    expect(isRealDate('2026-02-28')).toBe(true)
    expect(isRealDate('2026-02-30')).toBe(false)
    expect(isRealDate('2026-13-01')).toBe(false)
  })

  it('门票三态', () => {
    expect(toTicketVM({ needTicket: false }).label).toBe('免费')
    expect(toTicketVM({ needTicket: true, ticketNote: '需提前预约' }).label).toBe('需预约')
    expect(toTicketVM({ needTicket: true, ticketNote: '现场购票' }).label).toBe('需购票')
  })
})


describe('持久化容错', () => {
  it('缺失字段补默认值，非法元素被过滤', () => {
    const parsed = parsePayload(JSON.stringify({ version: 1, favoriteIds: [null, '', 'gugong'] }))
    expect(parsed?.favoriteIds).toEqual(['gugong'])
    expect(parsed?.visitIds).toEqual([])
    expect(parsed?.journeys).toEqual([])
  })

  it('乱码返回 null，交由 store 重置', () => {
    expect(parsePayload('{{{')).toBeNull()
  })

  it('剪贴板降级不抛异常', async () => {
    const ok = await copyText('https://example.com')
    expect(typeof ok).toBe('boolean')
  })
})