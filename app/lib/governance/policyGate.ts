import { teamPolicyStore } from '../db/teamPolicyStore'

export async function enforcePolicyGate(teamId: string) {
  const policy = await teamPolicyStore.get(teamId)

  const athleteAccessUntil = (policy as any)?.athleteAccessUntil

  if (
    athleteAccessUntil &&
    Date.now() > athleteAccessUntil
  ) {
    throw new Error('ATHLETE_ACCESS_EXPIRED')
  }
}
