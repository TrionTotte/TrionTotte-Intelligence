

import './globals.css'
import SecurityShell from './SecurityShell'
import ActivationGate from '../app/components/security/ActivationGate'



export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#000000" />

{/* iOS support */}
<link rel="apple-touch-icon" href="/icons/icon-180.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black" />
<meta name="apple-mobile-web-app-title" content="TrionTotte" />

{/* Favicon */}
<link rel="icon" href="/icons/icon-32.png" />

        <style>{`
          :root {
            --tt-bg: #f5f6f8;
            --tt-card: #ffffff;
            --tt-border: #e6e8ec;
            --tt-text: #0f172a;
            --tt-muted: #64748b;
            --tt-radius: 18px;
          }

          html, body {
            margin: 0;
            padding: 0;
            background: var(--tt-bg);
            font-family: -apple-system, BlinkMacSystemFont,
              "SF Pro Display",
              "SF Pro Text",
              "Inter",
              system-ui,
              Roboto,
              Helvetica,
              Arial,
              sans-serif;
            color: var(--tt-text);
          }
        `}</style>
      </head>

      <body>
  <ActivationGate>
    <SecurityShell>
      {children}
    </SecurityShell>
  </ActivationGate>
</body>
    </html>
  )
}


