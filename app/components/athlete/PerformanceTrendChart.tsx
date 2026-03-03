'use client'

type Point = {
  date: number
  rhr?: number | null
  hrv?: number | null
  vo2max?: number | null
  sprintSpeed?: number | null
  acceleration?: number | null
  totalDistanceWeekly?: number | null
}

function MetricRow({
  label,
  data,
  unit
}: {
  label: string
  data: (number | null | undefined)[]
  unit?: string
}) {
  const clean = data.map(v => v ?? 0)
  const max = Math.max(...clean)
  const min = Math.min(...clean)
  const range = max - min || 1

  const current = clean[clean.length - 1] ?? 0
  const previous = clean.length > 1 ? clean[clean.length - 2] : null
  const delta = previous != null ? current - previous : 0

  const arrow =
    previous == null
      ? '➖'
      : delta > 0
      ? '⬆'
      : delta < 0
      ? '⬇'
      : '➖'

  // RHR lower is better → flip arrow meaning
  const displayArrow =
    label === 'RHR'
      ? arrow === '⬆'
        ? '⬇'
        : arrow === '⬇'
        ? '⬆'
        : '➖'
      : arrow

  return (
    <div>
      <div className="text-xs text-muted mb-1 text-center">{label}</div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 4,
          height: 70
        }}
      >
        {clean.map((v, i) => {
          const h = ((v - min) / range) * 55 + 10

          return (
            <div
              key={i}
              style={{
                width: 8,
                height: h,
                background: '#2563eb',
                borderRadius: 3
              }}
              title={`${v}${unit || ''}`}
            />
          )
        })}
      </div>

      <div
        style={{
          textAlign: 'center',
          fontSize: 12,
          marginTop: 6,
          fontWeight: 600
        }}
      >
        {current}
        {unit || ''} {displayArrow}
      </div>

      {previous != null && (
        <div
          style={{
            textAlign: 'center',
            fontSize: 11,
            marginTop: 2,
            color: '#64748b'
          }}
        >
          Prev: {previous}
          {unit || ''} | Δ {delta > 0 ? '+' : ''}
          {delta}
        </div>
      )}
    </div>
  )
}

export default function PerformanceTrendChart({
  history
}: {
  history?: Point[]
}) {
  if (!history || history.length === 0) {
    return (
      <div className="text-sm text-muted">
        No performance history yet.
      </div>
    )
  }

  const sorted = [...history].sort((a, b) => a.date - b.date)

  return (
    <div>
      <div className="text-sm font-semibold text-slate-600 mb-3">
        Performance Trends (Week-to-Week)
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 12
        }}
      >
        <MetricRow label="RHR" data={sorted.map(p => p.rhr)} unit=" bpm" />
        <MetricRow label="HRV" data={sorted.map(p => p.hrv)} />
        <MetricRow label="VO2" data={sorted.map(p => p.vo2max)} />
        <MetricRow label="Speed" data={sorted.map(p => p.sprintSpeed)}unit=" km/h" />
        <MetricRow label="Accel" data={sorted.map(p => p.acceleration)}unit="m/s²"/>
        <MetricRow label="Distance" data={sorted.map(p => p.totalDistanceWeekly)} unit=" km" />
      </div>
    </div>
  )
}
