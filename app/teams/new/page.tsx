'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { teamStore } from '../../lib/db/teamStore'

export default function NewTeamPage() {
  const router = useRouter()

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [sport, setSport] = useState('')
  const [logo, setLogo] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  /* ===============================
     LOGO UPLOAD (LOCAL STORAGE)
  =============================== */

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      setLogo(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  /* ===============================
     CREATE TEAM
  =============================== */

  async function handleCreate() {
    if (!name.trim()) return

    setSaving(true)

    await teamStore.create({
      name: name.trim(),
      category: category || null,
      sport: sport || null,
      logo: logo || null
    })

    router.push('/teams?ts=' + Date.now())

  }

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-xl mx-auto space-y-6">

        {/* BACK BUTTON */}
        <button
          onClick={() => router.back()}
          className="btn btn-secondary px-4 py-2"
        >
          ← Back
        </button>

        <h1 className="heading-lg">Create Team</h1>

        <div className="card space-y-4">

          {/* TEAM NAME */}
          <input
            placeholder="Team name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full border rounded-xl px-4 py-3"
          />

          {/* CATEGORY */}
          <input
            placeholder="Category (e.g. U18, Rehab)"
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full border rounded-xl px-4 py-3"
          />

          {/* SPORT */}
          <input
            placeholder="Sport (optional)"
            value={sport}
            onChange={e => setSport(e.target.value)}
            className="w-full border rounded-xl px-4 py-3"
          />

          {/* LOGO UPLOAD */}
          <div>
            <div className="text-xs text-muted mb-1">Team Logo</div>

            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="w-full border rounded-xl px-3 py-2"
            />

            {logo && (
              <img
                src={logo}
                className="h-16 mt-3 rounded-lg border object-cover"
              />
            )}
          </div>

        </div>

        {/* CREATE BUTTON — SHORTER */}
        <button
          onClick={handleCreate}
          disabled={saving}
          className="btn btn-primary w-full py-3"
        >
          {saving ? 'Creating…' : 'Create Team'}
        </button>

      </div>
    </div>
  )
}
