'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {

  const router = useRouter()

  useEffect(() => {

    const license = localStorage.getItem('tt_license_key')
    const device = localStorage.getItem('tt_device_id')

    /* ================= NOT ACTIVATED ================= */
    if (!license || !device) {
      router.replace('/activate')
      return
    }

    /* ================= STAFF SELECTION ================= */
    router.replace('/switch')

  }, [])

  return null
}