type Patient = {
  id: string
  name: string
  category: 'athlete' | 'clinical'
  age: number
  sex: string
  primaryReason: string
  limb: string
  createdAt: string
}

const patients: Patient[] = []

export async function createPatient(
  input: Omit<Patient, 'id' | 'createdAt'>
) {
  const patient: Patient = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  }

  patients.push(patient)
  return patient
}

export async function listPatients() {
  return patients
}

export async function getPatientById(id: string) {
  return patients.find(patient => patient.id === id) || null
}
