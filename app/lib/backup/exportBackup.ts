import { patientStore } from '../db/patientStore'
import { teamStore } from '../db/teamStore'

export async function exportBackup() {
  const patients = await patientStore.list()
  const teams = await teamStore.list()

  return {
    meta: {
      app: 'triontotte-bfr',
      version: 1,
      exportedAt: new Date().toISOString(),
      deviceId:
        localStorage.getItem('deviceId') ??
        crypto.randomUUID(),
    },
    data: {
      patients,
      teams,
    }
  }
}
