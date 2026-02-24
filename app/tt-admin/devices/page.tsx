'use client'

import { useEffect, useState } from 'react'

type Device = {
  id: string
  device_id: string
  device_name: string | null
  org_id: string
  license_key: string
  approved: boolean
  revoked: boolean
  last_seen: string | null
}

export default function DevicesPage() {

  const [devices, setDevices] = useState<Device[]>([])

  async function loadDevices() {

  const res = await fetch('/api/tt-admin/list-devices')
  const data = await res.json()

  // ✅ SAFE ARRAY EXTRACTION
  setDevices(Array.isArray(data)
    ? data
    : data.devices || []
  )
}

  async function approve(deviceId: string) {
    await fetch('/api/tt-admin/approve-device', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ deviceId })
    })

    loadDevices()
  }

  useEffect(() => {
    loadDevices()
  }, [])
async function renameDevice(deviceId: string) {

  const name = prompt('Device name')

  if (!name) return

  await fetch('/api/tt-admin/rename-device', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      deviceId,
      name
    })
  })

  loadDevices()
}
async function revokeDevice(deviceId: string) {

  if (!confirm('Revoke this device?'))
    return

  await fetch('/api/tt-admin/revoke-device', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      deviceId
    })
  })

  loadDevices()
}
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>

      <h1
        style={{
          fontSize: 26,
          fontWeight: 700,
          marginBottom: 24
        }}
      >
        Platform Device Control
      </h1>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}
      >
        {devices.map(d => (

  <div
    key={d.device_id}
    className="card"
    style={{ padding: 20 }}
  >

    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 20
      }}
    >

      {/* ================= DEVICE DETAILS ================= */}
      <div>

        <div style={{ fontWeight: 600 }}>
          {d.device_name || 'Unnamed Device'}
        </div>

        <div style={{ fontSize: 12 }}>
          Device ID: {d.device_id}
        </div>

        <div style={{ fontSize: 12 }}>
          Org: {d.org_id}
        </div>

        <div style={{ fontSize: 12 }}>
          License: {d.license_key}
        </div>

        <div style={{ fontSize: 12 }}>
          Last Seen:
          {d.last_seen
            ? ' ' + new Date(d.last_seen).toLocaleString()
            : ' —'}
        </div>

        <div style={{ marginTop: 8 }}>
          Status:
          {d.revoked
            ? ' ❌ Revoked'
            : d.approved
            ? ' ✅ Approved'
            : ' ⏳ Pending'}
        </div>

      </div>

      {/* ================= ACTION BUTTONS ================= */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap'
        }}
      >

        {!d.approved && !d.revoked && (
          <button
            className="btn btn-primary"
            onClick={async () => {
              await fetch('/api/tt-admin/approve-device',{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                  deviceId:d.device_id
                })
              })
              loadDevices()
            }}
          >
            ✅ Approve
          </button>
        )}

        <button
          className="btn btn-outline"
          onClick={() => renameDevice(d.device_id)}
        >
          ✏️ Rename
        </button>

        {!d.revoked && (
          <button
            className="btn btn-outline"
            onClick={() => revokeDevice(d.device_id)}
          >
            ❌ Revoke
          </button>
        )}

        {d.revoked && (
          <button
            className="btn btn-outline"
            onClick={async () => {

              await fetch(
                '/api/tt-admin/restore-device',
                {
                  method:'POST',
                  headers:{
                    'Content-Type':'application/json'
                  },
                  body:JSON.stringify({
                    deviceId:d.device_id
                  })
                }
              )

              loadDevices()
            }}
          >
            ♻ Restore
          </button>
        )}

      </div>

    </div>

  </div>

))}
</div></div>)}