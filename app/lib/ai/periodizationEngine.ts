export function periodizationMode(input: {
  fatigue: number
  acwr: number
  nextMatchInDays?: number | null
  riskLevel?: string
}) {
  if (input.riskLevel === 'high') {
    return {
      mode: 'protect',
      message: 'Medical protection phase'
    }
  }

  if ((input.nextMatchInDays ?? 99) <= 2) {
    return {
      mode: 'taper',
      message: 'Pre-match load reduction'
    }
  }

  if (input.fatigue > 70) {
    return {
      mode: 'recovery',
      message: 'Fatigue-driven recovery block'
    }
  }

  if (input.acwr > 1.6) {
    return {
      mode: 'stabilize',
      message: 'Load spike detected — stabilize'
    }
  }

  return {
    mode: 'build',
    message: 'Performance development phase'
  }
}
