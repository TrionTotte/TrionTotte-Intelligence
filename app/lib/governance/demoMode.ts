// app/lib/governance/demoMode.ts

const DEMO_MODE_KEY = 'triontotte_demo_mode'

export const demoMode = {
  isEnabled(): boolean {
    if (typeof window === 'undefined') return false
    return localStorage.getItem(DEMO_MODE_KEY) === 'true'
  },

  enable() {
    if (typeof window === 'undefined') return
    localStorage.setItem(DEMO_MODE_KEY, 'true')
  },

  disable() {
    if (typeof window === 'undefined') return
    localStorage.removeItem(DEMO_MODE_KEY)
  },
}
