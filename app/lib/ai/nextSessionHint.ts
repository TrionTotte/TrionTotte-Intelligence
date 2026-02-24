import type { InterpretableSession } from './interpretSession'
import { interpretSession } from './interpretSession'

type SessionMode = 'clinical' | 'athlete'

export function getNextSessionHint(
  session: InterpretableSession,
  mode: SessionMode
) {
  const result = interpretSession(session)

  if (mode === 'clinical') {
    return {
      title: 'Next Rehab Session',
      focus:
        result.safety !== 'safe'
          ? 'Maintain or reduce pressure'
          : 'Gradual progression',
      notes: result.progressionAdvice,
    }
  }

  return {
    title: 'Next Training Session',
    focus:
      result.fatigueImpact === 'low'
        ? 'Progress overload'
        : 'Fatigue management',
    notes: result.progressionAdvice,
  }
}
