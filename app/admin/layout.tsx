'use client'

import { ReactNode, useEffect, useState } from 'react'
import Image from 'next/image'
import { supabase } from '../../app/lib/cloud/supabaseClient'
import { getOrgContext } from '@/app/lib/governance/orgContext'

export default function OrgAdminLayout({
  children,
}: {
  children: ReactNode
}) {

  /* ================= STATE ================= */

  const [adminEmail, setAdminEmail] = useState('')

  /* ================= LOAD EMAIL ONLY ================= */
  /* ✅ NO SECURITY HERE */

  useEffect(() => {
    async function loadUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setAdminEmail(session?.user?.email ?? '')
    }

    loadUser()
  }, [])

  /* ================= ORG CONTEXT ================= */

  const org = getOrgContext()

  /* ================= LAYOUT ================= */

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#f8fafc',
      }}
    >
      {/* ================= SIDEBAR ================= */}
      <aside
        style={{
          width: 240,
          background: '#fff',
          borderRight: '1px solid var(--tt-border)',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >

        {/* TOP */}
        <div>
          <strong>TrionTotte</strong>

          <div style={{ fontSize: 12, marginTop: 6 }}>
            {org?.name ?? 'Organisation'}
          </div>
        </div>

        {/* CLOUD STATUS */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'left',
            textAlign: 'left',
            width: '100%',
            padding: '12px 8px',
            gap: 8,
          }}
        >
          <div
            style={{
              fontSize: 'clamp(10px,0.9vw,12px)',
              fontWeight: 500,
              color: '#475569',
              letterSpacing: 0.2,
            }}
          >
            CLOUD SECURED •
             LIVE SYNCED
          </div>

          <div style={{ width: '100%', maxWidth: 180 }}>
            <Image
              src="/secure-cloud.png"
              alt="Cloud secured"
              width={350}
              height={250}
              priority
              style={{
                width: '140%',
                height: 'auto',
                objectFit: 'contain',
                textAlign: 'left',
              }}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div
          style={{
            borderTop: '1px solid #e2e8f0',
            paddingTop: 16,
            fontSize: 12,
            color: '#64748b',
            textAlign: 'center',
            wordBreak: 'break-all',
          }}
        >
          {adminEmail}
        </div>

      </aside>

      {/* ================= MAIN ================= */}
      <main style={{ flex: 1, padding: 30 }}>
        {children}
      </main>
    </div>
  )
}