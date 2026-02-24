import { hasCapability } from './roleGuard'
import { teamPolicyStore } from '../db/teamPolicyStore'

export async function enforceCoachRead(teamId: string) {
  if (!hasCapability('COACH_READ' as any)) {
    throw new Error('COACH_ACCESS_DENIED')
  }

  const policy = await teamPolicyStore.get(teamId)

  // policy shape changed across versions → read safely
  const visibility = (policy as any)?.athleteVisibility

  if (!policy || visibility === 'SELF_ONLY') {
    throw new Error('COACH_VISIBILITY_BLOCKED')
  }
}
