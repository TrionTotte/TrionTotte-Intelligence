import { requiresAthleteConsent } from './consentGate'

export function requireAthleteConsent(patient: any) {
  if (requiresAthleteConsent(patient)) {
    throw new Error('ATHLETE_CONSENT_REQUIRED')
  }
}

// ===============================
// ADMIN GUARD
// ===============================
export function requireAdmin() {
  const role = localStorage.getItem('triontotte_role')
  if (role !== 'TRIONTOTTE_ADMIN') {
    throw new Error('Access denied')
  }
}

// ===============================
// CAPABILITY GUARD (COMPAT LAYER)
// OLD FILES STILL CALL THIS
// ===============================
export function requireCapability(_: string) {
  // For now, treat all capabilities as admin-only
  requireAdmin()
}

// ===============================
export function requireAthleteAccess(patientId: string, patient: any) {
  if (!patient?.athleteAccess?.enabled) {
    throw new Error('ATHLETE_ACCESS_DISABLED')
  }

  if (
    patient.athleteAccess.expiresAt &&
    patient.athleteAccess.expiresAt < Date.now()
  ) {
    throw new Error('ATHLETE_ACCESS_EXPIRED')
  }
}
// ===============================
// ORG TYPE GUARD
// ===============================
export function requireOrgType(allowed: string[]) {
  const orgType = localStorage.getItem('triontotte_org_type')

  if (!orgType || !allowed.includes(orgType)) {
    throw new Error('ORG_ACCESS_DENIED')
  }
}

// ===============================
// LOGIN GUARD
// ===============================
export function requireLogin() {
  const email = localStorage.getItem('tt_admin_email')

  if (!email) {
    throw new Error('NOT_LOGGED_IN')
  }
}
