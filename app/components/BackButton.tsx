'use client'

import { useRouter } from 'next/navigation'

export default function BackButton({
  fallback = '/',
  label = 'Back',
}: {
  fallback?: string
  label?: string
}) {
  const router = useRouter()

  function handleBack() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push(fallback)
    }
  }

  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
    >
      <span className="text-lg">←</span>
      <span>{label}</span>
    </button>
  )
}
