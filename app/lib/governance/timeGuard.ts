// app/lib/governance/timeGuard.ts

const TIME_KEY = 'triontotte_last_seen_time'

export function checkTimeIntegrity(): {
  ok: boolean
  reason?: string
} {
  if (typeof window === 'undefined') {
    return { ok: true }
  }

  const now = Date.now()
  const stored = localStorage.getItem(TIME_KEY)

  if (stored) {
    const lastSeen = parseInt(stored, 10)

    // ⛔ Clock rollback detected
    if (now < lastSeen - 60_000) {
      return {
        ok: false,
        reason: 'TIME_ROLLBACK_DETECTED',
      }
    }
  }

  // Update last known good time
  localStorage.setItem(TIME_KEY, String(now))
  return { ok: true }
}
