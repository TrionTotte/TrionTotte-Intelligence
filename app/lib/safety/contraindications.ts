// app/lib/safety/contraindications.ts

export type ContraindicationResult = {
  blocked: boolean
  warnings: string[]
}

export type PatientSafetyData = {
  // 🔴 Hard contraindications
  hasDvt?: boolean
  vascularDisease?: boolean
  uncontrolledBp?: boolean
  pregnant?: boolean

  // 🟠 Relative contraindications
  recentSurgery?: boolean
  diabetes?: boolean
  cardiacDisease?: boolean
  neuropathy?: boolean
  baselinePain?: number
}

export function checkContraindications(
  data: PatientSafetyData
): ContraindicationResult {
  const warnings: string[] = []

  // =========================
  // HARD BLOCKS (STOP SESSION)
  // =========================

  if (data.hasDvt === true) {
    return {
      blocked: true,
      warnings: ['Active deep vein thrombosis (DVT)'],
    }
  }

  if (data.vascularDisease === true) {
    return {
      blocked: true,
      warnings: ['Severe peripheral vascular disease'],
    }
  }

  if (data.uncontrolledBp === true) {
    return {
      blocked: true,
      warnings: ['Uncontrolled hypertension (≥180/110)'],
    }
  }

  if (data.pregnant === true) {
    return {
      blocked: true,
      warnings: ['Pregnancy – specialist clearance required'],
    }
  }

  // =========================
  // RELATIVE CONTRAINDICATIONS
  // =========================

  if (data.recentSurgery === true) {
    warnings.push('Recent surgery (< 6 weeks)')
  }

  if (data.diabetes === true) {
    warnings.push('Diabetes')
  }

  if (data.cardiacDisease === true) {
    warnings.push('Cardiac disease history')
  }

  if (data.neuropathy === true) {
    warnings.push('Peripheral neuropathy')
  }

  if (
    typeof data.baselinePain === 'number' &&
    data.baselinePain > 4
  ) {
    warnings.push('High baseline pain (> 4 / 10)')
  }

  return {
    blocked: false,
    warnings,
  }
}
