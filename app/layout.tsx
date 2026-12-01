import type { Metadata, Viewport } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Random Bible Verse Generator (KJV) | VerseDraw', template: '%s | VerseDraw' },
  description:
    'Draw a random Bible verse from the King James Version, then read the verses around it. Psalms, Proverbs, the Gospels or the whole Bible. Free, no sign-up.',
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#17302a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
