'use client'

const STORAGE_KEY = 'tt_device_id'

function generateId(): string {
  const rand = crypto.randomUUID()
  const ts = Date.now().toString(36)
  const ua = navigator.userAgent.length.toString(36)

  return `TT-${ts}-${ua}-${rand}`
}

export function getDeviceIdentity(): string {
  if (typeof window === 'undefined') return ''

  let id = localStorage.getItem(STORAGE_KEY)

  if (!id) {
    id = generateId()
    localStorage.setItem(STORAGE_KEY, id)
  }

  return id
}

export const getDeviceId = getDeviceIdentity

export function resetDeviceIdentity() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

export function hasDeviceIdentity(): boolean {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem(STORAGE_KEY)
}