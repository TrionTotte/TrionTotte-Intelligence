'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../lib/db/patientStore'
import { generateReadiness } from '../../lib/ai/readinessEngine'
import { calculatePatientRisk } from '../../lib/ai/patientRiskScore'
import BackButton from '../../components/ui/BackButton'

type Patient = {
  id: string
  fullName: string
  type?: 'clinical' | 'athlete'
  age?: number | null
  sex?: string | null
  primaryGoal?: string | null
  notes?: string | null
  affectedLimb?: string | null
  dominantLimb?: string | null
  lop?: number | null
  sport?: string | null
  position?: string | null
  seasonPhase?: string | null
  sessions?: any[]
}

export default function PatientDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [patient, setPatient] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(true)
  const [draftSession, setDraftSession] = useState<any | null>(null)

  useEffect(() => {
    let active = true

    async function load() {
      const data = await patientStore.get(id)
      if (!data) return

      const draft = (data.sessions || []).find(
        (s: any) => s.status === 'draft'
      )

      if (active) {
        setPatient(data)
        setDraftSession(draft || null)
        setLoading(false)
      }
    }

    load()
    return () => { active = false }
  }, [id])

  if (loading) return <div style={{ padding: 32, textAlign: 'center' }}>Loading patient…</div>
  if (!patient) return <div style={{ padding: 32, textAlign: 'center' }}>Patient not found</div>

const readiness = generateReadiness(patient as any)
const risk = calculatePatientRisk(((patient as any).sessions || []) as any)

async function deleteDraft() {

    if (!draftSession) return

    const updated = (patient.sessions || []).filter(
      (s: any) => s.id !== draftSession.id
    )

    await patientStore.update(patient.id, {
      sessions: updated
    })

    location.reload()
  }

  return (
    <div style={{ padding: '32px 20px' }}>
      <div
        style={{
          maxWidth: 820,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24
        }}
      >
        <BackButton />

        {/* NAME + RISK */}
        <div className="card" style={{ padding: 20, textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            {patient.fullName}
          </div>

          <div style={{ marginTop: 10 }}>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                risk.level === 'high'
                  ? 'bg-red-100 text-red-700'
                  : risk.level === 'moderate'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {risk.level === 'high' && '🔴 HIGH RISK'}
              {risk.level === 'moderate' && '🟡 MODERATE RISK'}
              {risk.level === 'low' && '🟢 LOW RISK'}
            </span>
          </div>
        </div>

        {/* READINESS */}
        {readiness && (
          <div className="card" style={{ padding: 20 }}>
            <div className="text-xs text-muted mb-1">
              Readiness Status
            </div>

            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {readiness.score}%
            </div>

            <div style={{ fontSize: 14, marginTop: 4 }}>
              {readiness.state === 'ready' && '🟢 Ready'}
              {readiness.state === 'caution' && '🟡 Caution'}
              {readiness.state === 'recover' && '🔴 Recover'}
            </div>

            <div className="text-sm text-muted mt-2">
              {readiness.message}
            </div>
          </div>
        )}

        {/* PATIENT DATA */}
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {patient.age && (
            <div>
              <div className="text-xs text-muted">Age</div>
              <div className="text-lg font-medium">{patient.age}</div>
            </div>
          )}

          {patient.sex && (
            <div>
              <div className="text-xs text-muted">Sex</div>
              <div className="text-lg font-medium">{patient.sex}</div>
            </div>
          )}

          {patient.lop && (
            <div>
              <div className="text-xs text-muted">LOP</div>
              <div className="text-lg font-medium">
                {patient.lop} mmHg
              </div>
            </div>
          )}

          {patient.primaryGoal && (
            <div>
              <div className="text-xs text-muted">Goal</div>
              <div className="font-medium">{patient.primaryGoal}</div>
            </div>
          )}

          {patient.sport && (
            <div>
              <div className="text-xs text-muted">Sport</div>
              <div className="font-medium">{patient.sport}</div>
            </div>
          )}

          {patient.position && (
            <div>
              <div className="text-xs text-muted">Position</div>
              <div className="font-medium">{patient.position}</div>
            </div>
          )}

          {patient.seasonPhase && (
            <div>
              <div className="text-xs text-muted">Season Phase</div>
              <div className="font-medium">
                {patient.seasonPhase.replace('_', ' ')}
              </div>
            </div>
          )}

          {patient.affectedLimb && (
            <div>
              <div className="text-xs text-muted">Affected Limb</div>
              <div className="font-medium">{patient.affectedLimb}</div>
            </div>
          )}

          {patient.dominantLimb && (
            <div>
              <div className="text-xs text-muted">Dominant Limb</div>
              <div className="font-medium">{patient.dominantLimb}</div>
            </div>
          )}

          {patient.notes && (
            <div>
              <div className="text-xs text-muted">Notes</div>
              <div className="font-medium">{patient.notes}</div>
            </div>
          )}
        </div>

        {/* ACTIONS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <button
            onClick={() => router.push(`/patients/${id}/edit`)}
            className="btn btn-primary"
            style={{ height: 52 }}
          >
            Edit Patient
          </button>

          {draftSession ? (
            <>
              <button
                onClick={() =>
                  router.push(`/patients/${id}/sessions/${draftSession.id}`)
                }
                className="btn btn-primary"
                style={{ height: 52 }}
              >
                Resume Draft Session
              </button>

              <button
                onClick={deleteDraft}
                className="btn btn-outline"
                style={{ height: 52 }}
              >
                Delete Draft
              </button>
            </>
          ) : (
            <button
              onClick={() => router.push(`/patients/${id}/sessions/new`)}
              className="btn btn-secondary"
              style={{ height: 52 }}
            >
              Start BFR Session
            </button>
          )}

          <button
            onClick={() => router.push(`/patients/${id}/sessions`)}
            className="btn btn-outline"
            style={{ height: 52 }}
          >
            Session History
          </button>

          <button
            onClick={() => router.push(`/patients/${id}/recovery`)}
            className="btn btn-outline"
            style={{ height: 52 }}
          >
            Recovery Graphs
          </button>
        </div>
      </div>
    </div>
  )
}
