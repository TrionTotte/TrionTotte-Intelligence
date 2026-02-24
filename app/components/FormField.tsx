export function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="card space-y-2">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  )
}
