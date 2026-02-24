'use client'

import { useRouter } from 'next/navigation'

type StickyHeaderProps = {
  title: string
  backFallback?: string
  backLabel?: string
}

export default function StickyHeader({
  title,
  backFallback = '/',
  backLabel = 'Back',
}: StickyHeaderProps) {
  const router = useRouter()

  return (
    <>
      {/* Sticky wrapper — MUST NOT capture clicks */}
      <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        <div className="bg-white/95 backdrop-blur border-b border-slate-200">
          {/* Interactive row ONLY */}
          <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between pointer-events-auto">
            <button
              type="button"
              onClick={() => router.push(backFallback)}
              className="text-sm font-medium text-indigo-600"
            >
              ← {backLabel}
            </button>

            <h1 className="text-sm font-semibold text-slate-900 text-center flex-1">
              {title}
            </h1>

            <div className="w-16" />
          </div>
        </div>
      </div>

      {/* Spacer — MUST NOT block clicks */}
      <div className="h-14 pointer-events-none" />
    </>
  )
}
