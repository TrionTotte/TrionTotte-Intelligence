// app/lib/governance/athleteGate.ts
import { auditLog } from './auditLog'

export function enforceAthleteReadOnly() {
  auditLog.record(
    'ACCESS_CHECK',
    'Athlete read-only mode enforced',
    {
      role: 'ATHLETE',
      mode: 'READ_ONLY',
    }
  )

  return {
    canEdit: false,
    canExport: false,
    canViewOtherPatients: false,
  }
}
