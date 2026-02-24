import { ATHLETE_CONSENT_VERSION } from './consentVersion'
import { getDeviceId } from './deviceIdentity'

export function requiresAthleteConsent(patient: any): boolean {
  if (!patient?.athleteConsent?.accepted) return true
  if (patient.athleteConsent.version !== ATHLETE_CONSENT_VERSION)
    return true
  if (patient.athleteConsent.deviceId !== getDeviceId())
    return true

  return false
}
