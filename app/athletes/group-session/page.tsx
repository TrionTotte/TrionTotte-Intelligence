'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../lib/db/athleteStore'

import {
  calculatePressure,
  getProtocol,
  computeOcclusionTime
} from '../../lib/ai/bfrCoreEngine'

export default function GroupSessionPage() {
  const params = useSearchParams()
  const router = useRouter()

  const ids = params.get('ids')?.split(',') || []
  const [athletes, setAthletes] = useState<any[]>([])
  const [pressure, setPressure] = useState<any>(null)
  const [protocol, setProtocol] = useState<any>(null)
  const [occlusion, setOcclusion] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const loaded: any[] = []

      for (const id of ids) {
        const a = await athleteStore.get(id)
        if (a) loaded.push(a)
      }

      setAthletes(loaded)

      const base = loaded[0]
      if (!base) return

      const p = calculatePressure(base, {
        limb: 'leg',
        phase: 'strength'
      })

      const proto = getProtocol('strength')
      const occ = computeOcclusionTime(
        proto.sets.length,
        proto.rest
      )

      setPressure(p)
      setProtocol(proto)
      setOcclusion(occ)
    }

    load()
  }, [ids])

  return (
    <div className="space-y-6">

      <h1 className="heading-lg">Group BFR Setup</h1>

      <div className="card p-5">
        <div>Pressure</div>
        <div className="text-2xl font-bold">
          {pressure?.pressure} mmHg
        </div>
      </div>

      <div className="card p-5">
        <div>Protocol</div>
        <div>{protocol?.name}</div>
      </div>

      <div className="card p-5">
        <div>Occlusion</div>
        <div>{occlusion?.minutes} min</div>
      </div>

      <button
        className="btn btn-primary w-full"
        onClick={() =>
          router.push(`/athletes/group-session/execute?ids=${ids.join(',')}`)
        }
      >
        Start Session
      </button>
    </div>
  )
}
