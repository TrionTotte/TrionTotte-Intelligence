'use client'

import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../../lib/db/patientStore'
import { ATHLETE_CONSENT_VERSION } from '../../../lib/governance/consentVersion'
import { getDeviceId } from '../../../lib/governance/deviceIdentity'
import { auditLog, logAudit } from '../../../lib/governance/auditLog'

export default function AthleteConsentPage() {
  const { id } = useParams() as { id: string }
  const router = useRouter()
  const patient = patientStore.get(id)

 async function acceptConsent() {
    patientStore.update(id, {
      athleteConsent: {
        accepted: true,
        acceptedAt: Date.now(),
        version: ATHLETE_CONSENT_VERSION,
        deviceId: getDeviceId(),
      },
    })

    await logAudit(
  'ATHLETE_CONSENT_ACCEPTED',
  'Athlete consent accepted',
  { patientId: id }
)


    router.replace(`/athletes/${id}`)
  }

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-3xl mx-auto space-y-6">

        <div className="card space-y-2">
          <h1 className="text-xl font-semibold">
            Athlete Access Agreement
          </h1>
          <p className="text-sm text-muted">
            Please read carefully before continuing
          </p>
        </div>

        <div className="card space-y-4 text-sm">
          <p>
            This application provides <strong>read-only</strong> access to
            selected training and recovery information.
          </p>

          <p>
            It does <strong>not</strong> provide medical advice, diagnosis,
            or treatment recommendations.
          </p>

          <p>
            Any concerns regarding pain, injury, or training should be
            discussed directly with your clinician or coach.
          </p>

          <p className="text-xs text-muted">
            Version: {ATHLETE_CONSENT_VERSION}
          </p>
        </div>

        <button
          onClick={acceptConsent}
          className="btn btn-primary w-full py-4 text-base"
        >
          I Understand & Agree
        </button>

      </div>
    </div>
  )
}
