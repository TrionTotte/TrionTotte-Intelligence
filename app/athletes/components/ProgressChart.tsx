'use client'

type Point = {
  date: number
  value: number
}

export function ProgressChart({
  title,
  data,
  max = 10,
}: {
  title: string
  data: Point[]
  max?: number
}) {
  if (!data.length) return null

  return (
    <div className="card space-y-3">
      <p className="text-[11px] uppercase tracking-wide text-muted">
        {title}
      </p>

      <div className="space-y-2">
        {data.map((p, i) => (
          <div key={i} className="space-y-1">
            <div className="flex justify-between text-xs text-muted">
              <span>
                {new Date(p.date).toLocaleDateString()}
              </span>
              <span>{p.value}/{max}</span>
            </div>

            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500"
                style={{
                  width: `${(p.value / max) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
