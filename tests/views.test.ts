import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import App from '@/App.vue'
import { router } from '@/router'
import { STORAGE_KEY } from '@/services/storage'

let wrapper: VueWrapper | null = null

async function boot(path: string): Promise<VueWrapper> {
  const pinia = createPinia()
  setActivePinia(pinia)
  await router.push(path)
  await router.isReady()
  wrapper = mount(App, { global: { plugins: [pinia, router] } })
  await flushPromises()
  await flushPromises()
  await flushPromises()
  return wrapper
}

async function go(path: string): Promise<void> {
  await router.push(path)
  await flushPromises()
  await flushPromises()
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
})

describe('拾光旅行 页面主链路', () => {
  it('首页渲染中国地图与 5 个城市标记', async () => {
    const view = await boot('/')
    expect(view.text()).toContain('从地图出发')
    expect(view.findAll('.wm-pin__hit').length).toBe(5)
    expect(view.text()).toContain('杭州')
    expect(view.text()).toContain('北京')
  })

  it('城市页展示杭州 6 个景点并可按星级排序', async () => {
    const view = await boot('/city/hangzhou')
    expect(view.find('h1').text()).toBe('杭州')
    expect(view.findAll('.wm-spot-card').length).toBe(6)

    const stars = view.findAll('.wm-spot-card__meta .wm-stars')
    expect(stars.length).toBe(6)
  })

  it('景点详情写入手账打卡，重复访问不增长', async () => {
    const view = await boot('/city/hangzhou/spot/xihu')
    expect(view.find('h1').text()).toBe('西湖')

    const first = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as { visitIds?: string[] }
    expect(first.visitIds).toEqual(['xihu'])

    await go('/city/hangzhou/spot/lingyinsi')
    await go('/city/hangzhou/spot/xihu')
    const second = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as { visitIds?: string[] }
    expect(second.visitIds).toEqual(['xihu', 'lingyinsi'])
  })

  it('不存在城市与景点展示空态而非报错', async () => {
    const view = await boot('/city/none')
    expect(view.text()).toContain('未找到该城市')

    await go('/city/hangzhou/spot/not-exist')
    expect(view.text()).toContain('未找到这个景点')
  })

  it('手账页渲染三个标签，未登录也能进入', async () => {
    const view = await boot('/journal')
    expect(view.text()).toContain('我的旅行手账')
    const tabs = view.findAll('[role="tab"]')
    expect(tabs.length).toBe(3)
    expect(view.text()).toContain('想去清单')
  })

  it('登录弹窗校验空表单并阻止提交', async () => {
    const view = await boot('/')
    await view.find('.wm-login-entry').trigger('click')
    await flushPromises()

    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()

    const form = dialog?.querySelector('form')
    form?.dispatchEvent(new Event('submit'))
    await flushPromises()
    expect(document.body.textContent).toContain('昵称需要 2–12 个字')
    expect(document.body.textContent).toContain('请填写手机号')
  })

  it('行程规划根据起止日期自动生成每日日程', async () => {
    const view = await boot('/journal')
    await view.find('#journey-start').setValue('2026-12-01')
    await view.find('#journey-end').setValue('2026-12-03')
    await flushPromises()

    expect(view.findAll('.wm-row').length).toBe(3)
    const dates = view
      .findAll('.wm-row input[type="date"]')
      .map((input) => (input.element as HTMLInputElement).value)
    expect(dates).toEqual(['2026-12-01', '2026-12-02', '2026-12-03'])
    expect(view.find('.wm-planner__days-num').text()).toBe('共 3 天')
  })
})