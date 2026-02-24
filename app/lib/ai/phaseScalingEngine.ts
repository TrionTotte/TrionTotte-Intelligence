export function phaseScaling(phase?: string | null) {
  if (!phase) return 1

  const p = phase.toLowerCase()

  if (p.includes('preseason')) return 1.1
  if (p.includes('in_season')) return 0.9
  if (p.includes('return')) return 0.85
  if (p.includes('rehab')) return 0.75

  return 1
}
