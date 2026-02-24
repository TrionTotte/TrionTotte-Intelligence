import { getDeviceId } from './deviceIdentity'

export type ApprovedDevice = {
  id: string
  deviceId: string
  label?: string
  teamId?: string
  role?:string
  approvedAt?: number
  expiresAt?: number
}

const KEY = 'tt_registered_devices'

function load(): ApprovedDevice[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(devices: ApprovedDevice[]) {
  localStorage.setItem(KEY, JSON.stringify(devices))
}

export const deviceRegistry = {
  /* ===============================
     LIST
  =============================== */
  list(): ApprovedDevice[] {
    return load()
  },

  /* ===============================
     APPROVE CURRENT DEVICE
  =============================== */
 approve(device: {
  deviceId: string
  label?: string
  role?: string
  teamId?: string
}) {
  const all = load().filter(d => d.deviceId !== device.deviceId)

  all.push({
    id: crypto.randomUUID(),
    deviceId: device.deviceId,
    label: device.label ?? 'Device',
    role: device.role,
    teamId: device.teamId,
    approvedAt: Date.now(),
  })

  save(all)
},


  /* ===============================
     REVOKE DEVICE
  =============================== */
  revoke(deviceId: string) {
    const filtered = load().filter(d => d.deviceId !== deviceId)
    save(filtered)
  },

  /* ===============================
     CHECK IF CURRENT DEVICE APPROVED
  =============================== */
  isApproved(): boolean {
    const id = getDeviceId()
    if (!id) return false

    const now = Date.now()
    const devices = load()

    const record = devices.find(d => d.deviceId === id)
    if (!record) return false

    if (record.expiresAt && record.expiresAt < now) {
      return false
    }

    return true
  },
}
