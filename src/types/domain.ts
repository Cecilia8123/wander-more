export type StarLevel = 1 | 2 | 3 | 4 | 5

export type SpotTag =
  | '免费'
  | '夜景'
  | '美食'
  | '人文古迹'
  | '自然风光'
  | '亲子'
  | '摄影'
  | '演出'

export interface MapPosition {
  x: number
  y: number
}

export interface SpotItem {
  id: string
  cityId: string
  name: string
  summary: string
  desc: string
  star: StarLevel
  needTicket: boolean
  ticketNote?: string
  duration: string
  tags: SpotTag[]
  img: string
  miniImg: string
  position: MapPosition
}

export interface CityItem {
  id: string
  name: string
  slogan?: string
  intro?: string
  thumb?: string
  mapImg: string
  mapAspectRatio: number
  position: MapPosition
  spotList: SpotItem[]
}

export interface ScheduleItem {
  id: string
  date: string
  place: string
  plan: string
  stay: string
  note: string
}

export interface JourneyItem {
  id: string
  theme: string
  startDate: string
  endDate: string
  schedules: ScheduleItem[]
  pendingSpotIds: string[]
  updatedAt: string
}

export interface JourneyInput {
  id?: string
  theme: string
  startDate: string
  endDate: string
  schedules: ScheduleItem[]
  pendingSpotIds: string[]
}

export interface CitiesPayload {
  cities: CityItem[]
}

export type JournalTab = 'wish' | 'journey' | 'visit'
export type CitySortKey = 'star-desc' | 'star-asc' | 'name-asc'
export type TicketLabel = '免费' | '需预约' | '需购票'

export interface TicketVM {
  label: TicketLabel
  note?: string
}

export interface MapPinModel {
  id: string
  label: string
  accessibleName: string
  position: MapPosition
  variant: 'city' | 'spot-drop'
  star?: StarLevel
  needTicket?: boolean
  thumb?: string
  href?: string
}