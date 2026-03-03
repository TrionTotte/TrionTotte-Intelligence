'use client'

import { ReactNode, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../app/lib/cloud/supabaseClient'

export default function TTAdminLayout({
  children,
}: {
  children: ReactNode
}) {

  const router = useRouter()
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {

    async function check() {

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.replace('/login')
        return
      }

      const { data: profile } =
        await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()

      if (profile?.role === 'tt_admin') {
        setAllowed(true)
        return
      }

      router.replace('/admin')
    }

    check()

  }, [router])

  if (!allowed) return null

  return (
    <div style={{
      minHeight:'100vh',
      background:'#c4c7d3',
      color:'#d46408',
      padding:40
    }}>
      {children}
    </div>
  )
}