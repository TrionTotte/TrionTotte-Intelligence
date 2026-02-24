'use client'

export default function OrgSettingsPage() {
  // Mocked org data – replace with real context later
  const organisation = {
    name: 'TrionTotte Demo Organisation',
    type: 'Clinic',
    region: 'India',
    accessType: 'Trial',
    accessStart: '2026-01-01',
    accessEnd: '2026-01-31',
    status: 'Active',
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-8">
        Organisation Settings
      </h1>

      {/* ORG INFO */}
      <section className="bg-white border rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Organisation
        </h2>

        <Info label="Name" value={organisation.name} />
        <Info label="Type" value={organisation.type} />
        <Info label="Region" value={organisation.region} />
      </section>

      {/* ACCESS */}
      <section className="bg-white border rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Access & Subscription
        </h2>

        <Info label="Access Type" value={organisation.accessType} />
        <Info label="Status" value={organisation.status} />
        <Info label="Start Date" value={organisation.accessStart} />
        <Info label="Expiry Date" value={organisation.accessEnd} />
      </section>

      {/* GOVERNANCE */}
      <section className="bg-white border rounded-2xl p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Governance
        </h2>

        <div className="flex gap-4 flex-wrap">
          <a
            href="/onboarding/users"
            className="px-6 py-3 rounded-xl border hover:bg-gray-50"
          >
            Manage Users
          </a>

          <button
            disabled
            className="px-6 py-3 rounded-xl border opacity-40"
          >
            Audit Logs (Coming Soon)
          </button>

          <button
            disabled
            className="px-6 py-3 rounded-xl border opacity-40"
          >
            Contact Support
          </button>
        </div>
      </section>
    </div>
  )
}

function Info({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex justify-between py-2 border-b last:border-b-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  )
}
