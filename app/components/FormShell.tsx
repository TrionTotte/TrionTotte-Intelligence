'use client'

export default function FormShell({
  title,
  subtitle,
  children,
  primaryAction,
  secondaryAction,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  primaryAction?: React.ReactNode
  secondaryAction?: React.ReactNode
}) {
  return (
    <div className="min-h-screen px-5 py-6">
      <div className="max-w-xl mx-auto space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="heading-lg">{title}</h1>
          {subtitle && (
            <p className="text-sm text-muted mt-1">{subtitle}</p>
          )}
        </div>

        {/* CONTENT */}
        <div className="stack">
          {children}
        </div>

        {/* ACTIONS */}
        {(primaryAction || secondaryAction) && (
          <div className="card stack">
            {primaryAction}
            {secondaryAction}
          </div>
        )}

      </div>
    </div>
  )
}
