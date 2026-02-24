'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  ReferenceArea,
} from 'recharts'

import { fatigueIndex } from '../../lib/ai/elitePerformanceEngine'
import { generateAthleteRecovery } from '../../lib/ai/athleteRecoveryEngine'

export default function WellnessChart({ sessions }: { sessions: any[] }) {
  if (!sessions?.length) return null

  const recent = sessions.slice(-12)

  const data = recent.map((s, i) => {
    const partial = recent.slice(0, i + 1)

    const recovery = generateAthleteRecovery({
      sessions: partial
    })

    const fatigue = fatigueIndex(partial)

    return {
      name: `S${i + 1}`,

      pain: s.pain ?? 0,
      rpe: s.rpe ?? 0,
      fatigueInput: s.fatigue ?? 0,
      tightness: s.tightness ?? 0,
      soreness: s.soreness ?? 0,

      aiRecovery: recovery.score,
      aiFatigue: fatigue
    }
  })

  return (
    <div className="card">
      <div className="heading-md" style={{ marginBottom: 14 }}>
        Athlete Wellness Intelligence
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid stroke="#eee" />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Legend />

          {/* RISK ZONES */}
          <ReferenceArea y1={0} y2={40} fill="#dcfce7" fillOpacity={0.4} />
          <ReferenceArea y1={40} y2={70} fill="#fef9c3" fillOpacity={0.4} />
          <ReferenceArea y1={70} y2={100} fill="#fee2e2" fillOpacity={0.4} />

          {/* COACH INPUT */}

          <Line type="monotone" dataKey="pain" stroke="#dc2626" strokeWidth={2} name="Pain" />
          <Line type="monotone" dataKey="rpe" stroke="#0b0f19" strokeWidth={2} name="RPE" />
          <Line type="monotone" dataKey="fatigueInput" stroke="#ff7a00" strokeWidth={2} name="Fatigue" />
          <Line type="monotone" dataKey="tightness" stroke="#3b82f6" strokeWidth={2} name="Tightness" />
          <Line type="monotone" dataKey="soreness" stroke="#a855f7" strokeWidth={2} name="Soreness" />

          {/* AI OVERLAY */}

          <Line
            type="monotone"
            dataKey="aiRecovery"
            stroke="#16a34a"
            strokeWidth={3}
            strokeDasharray="4 4"
            name="AI Recovery"
          />

          <Line
            type="monotone"
            dataKey="aiFatigue"
            stroke="#f59e0b"
            strokeWidth={3}
            strokeDasharray="6 4"
            name="AI Fatigue"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
