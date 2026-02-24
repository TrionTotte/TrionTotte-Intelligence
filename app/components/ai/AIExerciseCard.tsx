type Props = {
  plan: any
  onUse: () => void
}

export default function AIExerciseCard({ plan, onUse }: Props) {
  if (!plan) return null

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
      <h2 className="text-lg font-semibold mb-3">
        AI Suggested Exercise Plan
      </h2>

      <div className="mb-2">
        <strong>Focus:</strong> {plan.focusArea}
      </div>

      <div className="mb-2">
        <strong>Intensity:</strong> {plan.intensityTier}
      </div>

      <div className="mb-2">
        <strong>Protocol:</strong> {plan.protocolStyle}
      </div>

      <div className="mb-4">
        <strong>Exercises:</strong>
        <ul className="mt-2 list-disc ml-5">
          {plan.exercises.map((ex: any) => (
            <li key={ex.id}>{ex.name}</li>
          ))}
        </ul>
      </div>

      <button
        onClick={onUse}
        className="bg-black text-white px-4 py-2 rounded-xl"
      >
        Use AI Plan
      </button>
    </div>
  )
}
