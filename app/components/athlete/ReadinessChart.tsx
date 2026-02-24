'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

export default function ReadinessChart({ sessions }: { sessions: any[] }) {
  if (!sessions?.length) return null

  const data = sessions.slice(-10).map((s, i) => ({
    name: `S${i + 1}`,
    readiness: s.readinessScore || 0,
    pain: s.painAfter || 0,
    pressure: s.pressurePercent || 0,
  }))

  return (
    <div className="card">
      <div className="heading-md" style={{ marginBottom: 12 }}>
        Performance Trend
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid stroke="#eee" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />

          <Line
            type="monotone"
            dataKey="readiness"
            stroke="#ff7a00"
            strokeWidth={3}
          />

          <Line
            type="monotone"
            dataKey="pain"
            stroke="#dc2626"
          />

          <Line
            type="monotone"
            dataKey="pressure"
            stroke="#0b0f19"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
