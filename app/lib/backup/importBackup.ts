import { patientStore } from '../db/patientStore'
import { teamStore } from '../db/teamStore'

export async function importBackup(
  backup: any
) {
  if (
    backup?.meta?.app !== 'triontotte-bfr' ||
    backup?.meta?.version !== 1
  ) {
    throw new Error('Invalid backup file')
  }

  const patients = backup?.data?.patients || []
  const teams = backup?.data?.teams || []

  /* -------------------------------
     RESTORE PATIENTS
  -------------------------------- */

  for (const p of patients) {
    try {
      await patientStore.create({
        fullName: p.fullName,
        ...p
      })
    } catch (err) {
      console.error('Failed to import patient', err)
    }
  }

  /* -------------------------------
     RESTORE TEAMS
  -------------------------------- */

  for (const t of teams) {
    try {
      await teamStore.create?.(t)
    } catch (err) {
      console.error('Failed to import team', err)
    }
  }

  return true
}
