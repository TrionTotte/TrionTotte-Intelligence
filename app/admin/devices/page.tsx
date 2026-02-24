'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/app/lib/cloud/supabaseClient'

type Device = {
  device_id: string
  device_name?: string
}

export default function AdminDevicesPage() {

  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDevices()
  }, [])

  async function loadDevices() {

  try {

    const licenseKey =
      localStorage.getItem('tt_license_key')

    if (!licenseKey) {
      setLoading(false)
      return
    }

    // ✅ get activated device ids
    const { data: license } = await supabase
      .from('licenses')
      .select('allowed_devices')
      .eq('key', licenseKey)
      .maybeSingle()

    const allowed =
      license?.allowed_devices ?? []

    const deviceIds =
      allowed.map((d:any)=>d.device_id)

    if (!deviceIds.length) {
      setDevices([])
      setLoading(false)
      return
    }

    // ✅ fetch LIVE device info
    const { data: deviceRows } = await supabase
      .from('devices')
      .select('device_id, device_name, last_seen')
      .in('device_id', deviceIds)

    setDevices(deviceRows ?? [])

  } catch (err) {
    console.error(err)
  }

  setLoading(false)
}

  if (loading)
    return (
      <div style={{ padding: 40 }}>
        Loading devices…
      </div>
    )

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>

      <h1
        style={{
          fontSize: 26,
          fontWeight: 700,
          marginBottom: 24
        }}
      >
        Activated Devices
      </h1>

      {devices.length === 0 && (
        <div className="card" style={{ padding: 20 }}>
          No activated devices.
        </div>
      )}

      {devices.map((d: any, i) => (

        <div
          key={i}
          className="card"
          style={{
            padding: 18,
            marginBottom: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }}
        >

          <div style={{ fontWeight: 600 }}>
            {d.device_name || 'Unnamed Device'}
          </div>

          <div style={{ fontSize: 12 }}>
            Device ID: {d.device_id}
          </div>

        </div>

      ))}

    </div>
  )
}