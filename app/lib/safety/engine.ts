export type SafetyContext = {
  patientLOP: number
  workingPressure: number
  pressurePercent: number
  limb: 'upper' | 'lower'
  mode: 'rehab' | 'training'
  sessionMinutes: number
  contraindications?: string[]
}

export type SafetyAlert = {
  level: 'warning' | 'block'
  message: string
}

export function runSafetyChecks(
  ctx: SafetyContext
): SafetyAlert[] {
  const alerts: SafetyAlert[] = []

  /* PRESSURE LIMIT */
  if (ctx.pressurePercent > 80) {
    alerts.push({
      level: 'block',
      message:
        'Working pressure exceeds 80% of LOP. Reduce pressure before continuing.',
    })
  }

  /* SESSION DURATION */
  if (ctx.sessionMinutes > 20) {
    alerts.push({
      level: 'warning',
      message:
        'Continuous occlusion time exceeds 20 minutes. Consider deflation or rest.',
    })
  }

  /* MODE + LIMB LOGIC */
  if (ctx.mode === 'rehab' && ctx.limb === 'upper') {
    alerts.push({
      level: 'warning',
      message:
        'Upper limb BFR in rehab mode requires additional monitoring.',
    })
  }

  /* CONTRAINDICATIONS */
  if (ctx.contraindications?.length) {
    alerts.push({
      level: 'block',
      message:
        'Patient has documented contraindications. BFR session should not continue.',
    })
  }

  return alerts
}
