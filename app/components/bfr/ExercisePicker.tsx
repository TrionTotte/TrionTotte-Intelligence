'use client'

import { useState } from 'react'

export default function ExercisePicker({
  library,
  selected,
  onChange
}: {
  library: any[]
  selected: any[]
  onChange: (exercises: any[]) => void
}) {
  const [search, setSearch] = useState('')

  const filtered = library.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  function toggle(ex: any) {
    const exists = selected.find((s: any) => s.name === ex.name)

    if (exists) {
      onChange(selected.filter((s: any) => s.name !== ex.name))
    } else {
      onChange([...selected, ex])
    }
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="text-xs text-muted">
        Exercise Selection (Manual Override)
      </div>

      <input
        className="input w-full"
        placeholder="Search exercise..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="max-h-60 overflow-y-auto space-y-2">
        {filtered.map((ex: any) => {
          const active = selected.some((s: any) => s.name === ex.name)

          return (
            <div
              key={ex.name}
              onClick={() => toggle(ex)}
              className={`p-3 rounded-xl border cursor-pointer
                ${active ? 'bg-black text-white' : ''}
              `}
            >
              {ex.name}
            </div>
          )
        })}
      </div>
    </div>
  )
}
