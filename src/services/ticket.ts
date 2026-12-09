import type { SpotItem, TicketVM } from '@/types/domain'

export function toTicketVM(spot: Pick<SpotItem, 'needTicket' | 'ticketNote'>): TicketVM {
  const note = spot.ticketNote?.trim()
  if (!spot.needTicket) {
    return note ? { label: '免费', note } : { label: '免费' }
  }
  if (note && /预约|限流|实名/.test(note)) {
    return { label: '需预约', note }
  }
  return note ? { label: '需购票', note } : { label: '需购票' }
}