'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

export default function ActivationGate({
  children,
}: {
  children: React.ReactNode
}) {

  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {

    const license =
      localStorage.getItem('tt_license_key')

    const org =
      localStorage.getItem('tt_org_id')

    const device =
      localStorage.getItem('tt_device_id')

    const activating =
      pathname.startsWith('/activate')

    if (!license || !org || !device) {
      if (!activating) {
        router.replace('/activate')
        return
      }
    }

    setReady(true)

  }, [pathname, router])

  if (!ready) return null

  return <>{children}</>
}