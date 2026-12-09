const SHOWN = 'wander-more:guide:shown:v1'
const previousKeys = [
  'wander-more:onboarding:v1',
  ...['home', 'city', 'spot', 'journal'].map(segment => `wander-more:tour:${segment}:v1`)
]
let shownInDocument = false

// Remember opening, even if the visitor reloads before finishing the first step.
export function claimFirstGuide(): boolean {
  if (shownInDocument) return false
  shownInDocument = true
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[storageName]
      if ([SHOWN, ...previousKeys].some(key => storage.getItem(key) === '1')) return false
      storage.setItem(SHOWN, '1')
      return true
    } catch {
      // Try the tab's storage if the browser disallows persistent storage.
    }
  }
  return true
}
