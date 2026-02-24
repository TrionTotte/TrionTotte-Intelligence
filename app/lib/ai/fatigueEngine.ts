export type BfrSession = {
  limb?: 'left_arm' | 'right_arm' | 'left_leg' | 'right_leg'
  pressurePercent?: number
  sets?: number

  rpe?: number
  pain?: number
  fatigue?: number
  createdAt?: number
}

type Limb =
  | 'left_arm'
  | 'right_arm'
  | 'left_leg'
  | 'right_leg'

type LimbFatigue = {
  acuteLoad: number
  chronicLoad: number
  fatigueRatio: number
  status:
    | 'underloaded'
    | 'optimal'
    | 'high'
    | 'danger'
}

type AsymmetryResult = {
  limbPair: 'arms' | 'legs'
  left: number
  right: number
  differencePercent: number
  flagged: boolean
}

function loadScore(s: BfrSession) {
  return (
    ((s.pressurePercent ?? 0) / 100) *
    (s.sets ?? 0) *
    15
  )
}

export function computeLimbFatigue(
  sessions: BfrSession[],
  limb: Limb
): LimbFatigue {
  const limbSessions = sessions.filter(
    s => s.limb === limb
  )

  const acute = limbSessions
    .slice(-3)
    .reduce((sum, s) => sum + loadScore(s), 0)

  const chronic = limbSessions
    .slice(-10)
    .reduce((sum, s) => sum + loadScore(s), 0) || 1

  const ratio = acute / chronic

  let status: LimbFatigue['status'] = 'optimal'

  if (ratio < 0.8) status = 'underloaded'
  else if (ratio <= 1.3) status = 'optimal'
  else if (ratio <= 1.6) status = 'high'
  else status = 'danger'

  return {
    acuteLoad: acute,
    chronicLoad: chronic,
    fatigueRatio: Number(ratio.toFixed(2)),
    status,
  }
}

export function computeAsymmetry(
  sessions: BfrSession[]
): AsymmetryResult[] {
  const results: AsymmetryResult[] = []

  const pairs: Array<{
    limbPair: 'arms' | 'legs'
    left: Limb
    right: Limb
  }> = [
    {
      limbPair: 'arms',
      left: 'left_arm',
      right: 'right_arm',
    },
    {
      limbPair: 'legs',
      left: 'left_leg',
      right: 'right_leg',
    },
  ]

  for (const pair of pairs) {
    const leftLoad = sessions
      .filter(s => s.limb === pair.left)
      .reduce((sum, s) => sum + loadScore(s), 0)

    const rightLoad = sessions
      .filter(s => s.limb === pair.right)
      .reduce((sum, s) => sum + loadScore(s), 0)

    const max = Math.max(leftLoad, rightLoad) || 1
    const diff = Math.abs(leftLoad - rightLoad)
    const percent = (diff / max) * 100

    results.push({
      limbPair: pair.limbPair,
      left: Number(leftLoad.toFixed(1)),
      right: Number(rightLoad.toFixed(1)),
      differencePercent: Number(percent.toFixed(1)),
      flagged: percent > 20,
    })
  }

  return results
}
