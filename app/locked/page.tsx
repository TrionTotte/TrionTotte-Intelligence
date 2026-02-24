'use client'

export default function LockedPage() {
  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-md mx-auto mt-20">

        <div className="card p-6 text-center space-y-4">

          <h1 className="heading-lg">
            License Required
          </h1>

          <p className="text-muted">
            This device is not authorised to use TrionTotte Intelligence.
          </p>

          <p className="text-sm text-muted">
            Your license may have expired or this device is not registered.
          </p>

          <button
            onClick={() => window.location.href = '/activate'}
            className="btn btn-primary w-full mt-4"
          >
            Activate License
          </button>

        </div>

      </div>
    </div>
  )
}
