'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Legend
} from 'recharts'

import { fatigueIndex } from '../../lib/ai/elitePerformanceEngine'
import { generateAthleteRecovery } from '../../lib/ai/athleteRecoveryEngine'

export default function WellnessChart({ sessions }: { sessions: any[] }) {

  if (!sessions?.length) return null

  const recent = sessions.slice(-8)

  const data = recent.map((s, i) => {
    const partial = recent.slice(0, i + 1)

    const recovery = generateAthleteRecovery({ sessions: partial })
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
    <div
      className="performance-card"
      
    >
      <div
        className="heading-md"
        style={{ marginBottom: 18, }}
      >
        Wellness Intelligence
      </div>

      <ResponsiveContainer width="100%" height={360}>
        <BarChart data={data} barGap={2} barCategoryGap={16}>
<Legend
  verticalAlign="top"
  align="center"
  iconType="circle"
  wrapperStyle={{
    color: '#9ca3af',
    fontSize: 12,
    paddingBottom: 10
  }}
/>
          <CartesianGrid
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />

          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#ffffff', fontSize: 11 }}
          />

          <YAxis
            domain={[0,100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#ffffff', fontSize: 11 }}
          />

          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            contentStyle={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              color: '#fff'
            }}
          />

          {/* COACH INPUTS (Muted) */}
          <Bar dataKey="pain" name="Pain" fill="rgba(248, 6, 6, 0.95)" />

<Bar dataKey="rpe" name="RPE" fill="rgba(255, 255, 255, 0.56)" />

<Bar
  dataKey="fatigueInput"
  name="Fatigue Input"
  fill="rgba(255, 106, 0, 0.68)"
/>

<Bar
  dataKey="tightness"
  name="Tightness"
  fill="rgba(11, 99, 240, 0.68)"
/>

<Bar
  dataKey="soreness"
  name="Soreness"
  fill="rgba(225, 247, 85, 0.86)"
/>

          {/* AI METRICS (Dominant) */}
          <Bar
            dataKey="aiFatigue"
            fill="#ff6a00"
            radius={[4,4,0,0]}
          />

          <Bar
            dataKey="aiRecovery"
            fill="#22c55e"
            radius={[4,4,0,0]}
          />

          <ReferenceLine
            y={70}
            stroke="rgba(255,106,0,0.3)"
            strokeDasharray="4 4"
          />

        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}