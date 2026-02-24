'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { athleteStore } from '../../lib/db/athleteStore'

export default function UploadAthletesPage() {
  const router = useRouter()
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [count, setCount] = useState(0)

  async function importCSV() {
    if (!text.trim()) return

    setSaving(true)

    const lines = text.split('\n').filter(Boolean)

    let created = 0

    for (const line of lines) {
      const [fullName, sport, position, seasonPhase] =
        line.split(',').map(s => s.trim())

      if (!fullName) continue

      await athleteStore.create({
        fullName,
        sport,
        position,
        seasonPhase
      })

      created++
    }

    setCount(created)
    setSaving(false)

    setTimeout(() => {
      router.push('/athletes')
    }, 800)
  }

  return (
    <div style={{ padding: '32px 20px' }}>
      <div
        style={{
          maxWidth: 820,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 22
        }}
      >
        {/* TITLE */}
        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>
          Upload Athletes
        </h1>

        {/* CSV INPUT CARD */}
        <div className="card" style={{ padding: 22 }}>
          <div className="text-sm text-muted">
            Paste CSV rows (one athlete per line):
          </div>

          <div className="text-xs text-muted" style={{ marginTop: 6 }}>
            Format:
            <br />
            Name, Sport, Position, SeasonPhase
          </div>

          <textarea
            className="input w-full h-48 font-mono"
            style={{ marginTop: 12 }}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Rahul Sharma,Football,Striker,preseason
Amit Verma,Football,Defender,in_season
John Smith,Rugby,Forward,return_to_play`}
          />
        </div>

        {/* IMPORT BUTTON */}
        <div className="card" style={{ padding: 16 }}>
          <button
            onClick={importCSV}
            disabled={saving}
            className="btn btn-primary w-full h-12"
          >
            {saving ? 'Importing…' : 'Import Athletes'}
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {count > 0 && (
          <div className="card" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ color: '#16a34a', fontWeight: 600 }}>
              {count} athletes imported
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
