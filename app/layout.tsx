import './globals.css'
import SecurityShell from './SecurityShell'
import ActivationGate from './components/security/ActivationGate'
import ThemeToggle from './components/ui/ThemeToggle'

/* ================= ELITE METADATA ================= */

export const metadata = {
  title: {
    default: 'TrionTotte Intelligence',
    template: '%s • TrionTotte Intelligence',
  },

  description:
    'Elite Training, Performance Intelligence & Rehabilitation Command System',

  applicationName: 'TrionTotte Intelligence',

  manifest: '/manifest.json',

  

  icons: {
    icon: '/icons/icon-32.png',
    apple: '/icons/icon-180.png',
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: 'black',
    title: 'TrionTotte Intelligence',
  },
}
export const viewport = {
  themeColor: '#000000',
}
/* ================= ROOT ================= */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="tt-root">

  {/* PERFORMANCE BACKGROUND */}
  <div className="performance-bg" />

  {/* BRAND LOGO LAYER */}
  <div className="brand-bg" />
  

  {/* APPLICATION */}
  <div className="app-layer">
    <div className="tt-app-shell"/>
    <ActivationGate>
      <SecurityShell>
        {children}
        <ThemeToggle />
      </SecurityShell>
    </ActivationGate>
  </div>

</body>
    </html>
  )
}