'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type OrgType = 'clinic' | 'hospital' | 'sports_club'

export default function SignupPage() {
  const router = useRouter()

  const [orgName, setOrgName] = useState('')
  const [orgType, setOrgType] = useState<OrgType | null>(null)
  const [adminName, setAdminName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit =
    orgName.trim() &&
    orgType &&
    adminName.trim() &&
    adminEmail.includes('@')

  async function handleSubmit() {
    if (!canSubmit) return

    setLoading(true)

    /**
     * NOTE:
     * This is where your existing SQL / API will plug in.
     * For now we simulate success and move forward.
     */

    // Example payload you will send to backend
    const payload = {
      organisation: {
        name: orgName,
        type: orgType,
      },
      admin: {
        name: adminName,
        email: adminEmail,
      },
    }

    console.log('SIGNUP PAYLOAD', payload)

    // TODO: replace with real API call
    await new Promise((r) => setTimeout(r, 800))

    // After org creation → onboarding (user setup)
    router.push('/onboarding/users')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-xl bg-white border rounded-2xl p-8">
        {/* HEADER */}
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Create Organisation
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Set up your clinic, hospital, or sports club
          </p>
        </header>

        {/* ORG NAME */}
        <section className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Organisation Name
          </label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g. Apex Sports Rehab"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
          />
        </section>

        {/* ORG TYPE */}
        <section className="mb-8">
          <p className="text-sm font-medium text-gray-700 mb-3">
            Organisation Type
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <OrgTypeCard
              title="Clinic"
              description="Physiotherapy & rehab clinics"
              active={orgType === 'clinic'}
              onClick={() => setOrgType('clinic')}
            />
            <OrgTypeCard
              title="Hospital"
              description="Multi-speciality or public hospitals"
              active={orgType === 'hospital'}
              onClick={() => setOrgType('hospital')}
            />
            <OrgTypeCard
              title="Sports Club"
              description="Teams & performance centres"
              active={orgType === 'sports_club'}
              onClick={() => setOrgType('sports_club')}
            />
          </div>

          <p className="text-xs text-gray-400 mt-3">
            Organisation type cannot be changed later
          </p>
        </section>

        {/* ADMIN */}
        <section className="mb-8">
          <p className="text-sm font-medium text-gray-700 mb-3">
            Organisation Admin
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="Admin name"
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />
            <input
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Admin email"
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </section>

        {/* ACCESS INFO */}
        <section className="mb-8 bg-gray-50 border rounded-xl p-4">
          <p className="text-sm text-gray-700 font-medium">
            Access Information
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Trial / contract duration will be applied after verification.
            Access is organisation-wide and time-limited.
          </p>
        </section>

        {/* CTA */}
        <button
          disabled={!canSubmit || loading}
          onClick={handleSubmit}
          className="w-full py-3 rounded-xl bg-black text-white font-medium disabled:opacity-40 hover:bg-gray-900 transition"
        >
          {loading ? 'Creating Organisation…' : 'Create Organisation'}
        </button>
      </div>
    </div>
  )
}

/* ===============================
   UI COMPONENTS
   =============================== */

function OrgTypeCard({
  title,
  description,
  active,
  onClick,
}: {
  title: string
  description: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left border rounded-xl p-4 transition relative
        ${
          active
            ? 'bg-white border-black shadow'
            : 'bg-gray-100 hover:bg-gray-200'
        }`}
    >
      {active && (
        <div className="absolute left-0 top-0 h-full w-1 bg-black rounded-l-xl" />
      )}
      <p className="font-medium text-gray-900">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{description}</p>
    </button>
  )
}
