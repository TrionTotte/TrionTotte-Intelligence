import { validateLicense } from '../lib/governance/licenseManager'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function AuthGuard({ children }: any) {
  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function check() {
      const valid = await validateLicense()

      if (!valid) {
        router.replace('/activate')
        return
      }

      const orgType = localStorage.getItem('tt_org_type')

      // 🚫 Block ONLY for clubs
      if (orgType === 'club') {
        if (
          pathname === '/patients' ||
          pathname.startsWith('/patients/') ||
          pathname === '/dashboard'
        ) {
          router.replace('/switch')
          return
        }
      }

      setReady(true)
    }

    check()
  }, [pathname])

  if (!ready) return null

  return children
}
