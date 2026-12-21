import './globals.css'
import dynamic from 'next/dynamic'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Providers from '@/components/Providers'
import SetupBanner from '@/components/SetupBanner'

import CustomCursor from '@/components/CustomCursor'
import AnnouncementPopup from '@/components/AnnouncementPopup'
import CookieConsent from '@/components/CookieConsent'
import { ThemeProvider, themeInitScript } from '@/components/ThemeProvider'
import { heroVideoUrl } from '@/lib/covers'

// Vercel Analytics + Speed Insights. Loaded dynamically with ssr:false so that
// if @vercel/analytics / @vercel/speed-insights haven't been installed yet (e.g.
// user forgot to run `npm install` after pulling the update), the dev server
// still starts — analytics simply won't activate until `npm install` is run.
const Analytics = dynamic(
  () => import('@vercel/analytics/next').then(m => m.Analytics).catch(() => () => null),
  { ssr: false }
)
const SpeedInsights = dynamic(
  () => import('@vercel/speed-insights/next').then(m => m.SpeedInsights).catch(() => () => null),
  { ssr: false }
)

// Hero video preload URL — uses the same helper the video component uses so
// <link rel=preload> and the actual <video src=> always match.
const DESKTOP_VIDEO_PRELOAD = heroVideoUrl('home-montage.mp4', { width: 1280, bitrateKbps: 1500 })

const SITE_URL = process.env.NEXTAUTH_URL || 'https://beyondlegacy.com'
const SITE_DESCRIPTION =
  'BEYOND LEGACY is the house artists choose to leave their mark on — stream the roster, watch the films, and send digital gifts that move the vision forward.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'BEYOND LEGACY',
    template: '%s | BEYOND LEGACY',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'BEYOND LEGACY',
  keywords: ['Beyond Legacy', 'BEYOND LEGACY', 'music', 'artists', 'entertainment', 'digital gifts', 'independent artists'],
  authors: [{ name: 'Beyond Legacy' }],
  creator: 'Beyond Legacy',
  openGraph: {
    type: 'website',
    siteName: 'BEYOND LEGACY',
    title: 'BEYOND LEGACY',
    description: SITE_DESCRIPTION,
    url: '/',
    images: [
      {
        url: '/beyond-legacy/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'BEYOND LEGACY',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BEYOND LEGACY',
    description: SITE_DESCRIPTION,
    images: ['/beyond-legacy/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/beyond-legacy/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/beyond-legacy/favicon-64.png', sizes: '64x64', type: 'image/png' },
    ],
    apple: [
      { url: '/beyond-legacy/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ECEDF1' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0D' },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full dark" suppressHydrationWarning>
      <head>
        {/* Runs BEFORE React hydrates — prevents flash of wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />

        {/* Background painted before CSS loads to prevent a flash; the brand
            default is stage-ink dark, and the inline theme script switches
            the pre-paint colour to press-sheet white when the saved theme
            is light. */}
        <style dangerouslySetInnerHTML={{ __html: 'html,body{background-color:#0B0B0D!important}html.light,html.light body,html[data-theme="light"],html[data-theme="light"] body{background-color:#ECEDF1!important}' }} />

        {/* Performance hints: start TCP+TLS handshakes early so Google OAuth
            and third-party requests don't pay RTT cost on first click. */}
        <link rel="preconnect" href="https://accounts.google.com" crossOrigin="" />
        <link rel="preconnect" href="https://www.googleapis.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://accounts.google.com" />

        {/* Cloudinary CDN — preconnect so artist portraits / album covers / hero
            video start their TLS handshake immediately on first visit. */}
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />

        {/* Official Beyond Legacy mark — the paper-theme (black) logo is the
            default; the espresso-theme white mark loads alongside it. */}
        <link rel="preload" as="image" href="/beyond-legacy/logo-black.webp" type="image/webp" fetchPriority="high" />

        {/* Preload the hero video poster so it paints immediately while the
            video buffers in the background. */}
        <link rel="preload" as="image" href="/uploads/images/home/video-poster.webp" fetchPriority="high" type="image/webp" />

        {/* Preload the first seconds of the desktop hero video; mobile uses
            preload=metadata (no link preload) to save data. */}
        <link rel="preload" as="video" href={DESKTOP_VIDEO_PRELOAD} type="video/mp4" media="(min-width: 1024px)" />
      </head>
      <body
        className="font-sans flex flex-col antialiased"
        style={{ minHeight: '100dvh', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
      >
        <ThemeProvider>
          <Providers>
            <Navbar />
            <SetupBanner />
            <main className="flex-1 flex flex-col safe-bottom">{children}</main>
            <Footer />
            <CustomCursor />
            <AnnouncementPopup />
            <CookieConsent />
            <Analytics />
            <SpeedInsights />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
