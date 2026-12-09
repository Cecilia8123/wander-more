import { computed, type Ref } from 'vue'
import type { MapPinModel } from '@/types/domain'

export interface PinLayoutItem {
  pin: MapPinModel
  count: number
  members: MapPinModel[]
}

export interface LayoutSize {
  width: number
  height: number
}

export function usePinLayout(
  pins: Ref<readonly MapPinModel[]>,
  size: Ref<LayoutSize>,
  gap: Ref<number>,
  enabled: Ref<boolean>
) {
  const items = computed<PinLayoutItem[]>(() => {
    const list = pins.value
    if (!enabled.value || list.length <= 1) {
      return list.map((pin) => ({ pin, count: 1, members: [pin] }))
    }

    const width = Math.max(size.value.width, 1)
    const height = Math.max(size.value.height, 1)
    const threshold = Math.max(gap.value, 8)

    const sorted = [...list].sort((a, b) => {
      const starDiff = (b.star ?? 0) - (a.star ?? 0)
      if (starDiff !== 0) return starDiff
      return a.position.y - b.position.y
    })

    const placed: PinLayoutItem[] = []

    for (const pin of sorted) {
      const px = (pin.position.x / 100) * width
      const py = (pin.position.y / 100) * height
      let host: PinLayoutItem | null = null
      for (const item of placed) {
        const hx = (item.pin.position.x / 100) * width
        const hy = (item.pin.position.y / 100) * height
        if (Math.hypot(px - hx, py - hy) < threshold) {
          host = item
          break
        }
      }
      if (host) {
        host.members.push(pin)
        host.count += 1
      } else {
        placed.push({ pin, count: 1, members: [pin] })
      }
    }

    return placed
  })

  return { items }
}