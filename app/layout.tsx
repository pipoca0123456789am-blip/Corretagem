import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const siteUrl = 'https://imovix.store'
const siteDescription =
  'Sua imobiliária em movimento. Plataforma PropTech para corretores.'
/** Cache-bust for WhatsApp/iMessage link previews (they cache og:image aggressively). */
const ogImagePath = '/og.png?v=20261126'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Imovix',
    template: '%s · Imovix',
  },
  description: siteDescription,
  applicationName: 'Imovix',
  authors: [{ name: 'Imovix' }],
  creator: 'Imovix',
  publisher: 'Imovix',
  appleWebApp: {
    capable: true,
    title: 'Imovix',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=20261126', sizes: '48x48' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/icon.svg?v=20261126', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png?v=20261126', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png?v=20261126', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      {
        url: '/icons/apple-touch-icon.png?v=20261126',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcut: '/favicon.ico?v=20261126',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: siteUrl,
    siteName: 'Imovix',
    title: 'Imovix',
    description: siteDescription,
    images: [
      {
        url: ogImagePath,
        width: 1200,
        height: 630,
        alt: 'Imovix — Sua imobiliária em movimento.',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Imovix',
    description: siteDescription,
    images: [ogImagePath],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0B1B32' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1B32' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`bg-background ${plusJakarta.variable} ${fraunces.variable}`}
    >
      <body className="antialiased bg-background text-foreground font-sans">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
