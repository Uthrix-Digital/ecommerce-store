import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import {
  Baloo_Bhaina_2,
  Comfortaa,
  Comic_Neue,
  Poppins,
} from 'next/font/google';
import '@/assets/styles/globals.css';
import { siteConfig } from '@/config/site';
import { BRAND_THEME_COLOR } from '@/config/pwa';
import { baseOpenGraph, isIndexableDeploy, noIndex } from '@/lib/metadata';
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';
import PageViews from '@/features/analytics/components/page-views';
import ConsentBanner from '@/features/analytics/components/consent-banner';
import JsonLd from '@/components/shared/json-ld';
import {
  organizationJsonLd,
  websiteJsonLd,
} from '@/lib/structured-data';
import { SpeedInsights } from '@vercel/speed-insights/next';

const comfortaa = Comfortaa({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-comfortaa',
});

// Headings use Chalkboard SE where installed (macOS); Comic Neue elsewhere
const comicNeue = Comic_Neue({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-comic-neue',
});

const baloo = Baloo_Bhaina_2({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-baloo',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: {
    template: `%s | ${siteConfig.name}`,
    default: siteConfig.name,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  metadataBase: new URL(siteConfig.url),
  // The share image is app/opengraph-image.tsx. No og:url here: every page
  // would inherit it and share as the home page.
  openGraph: baseOpenGraph,
  twitter: { card: 'summary_large_image' },
  // Previews and local runs stay out of search results (robots.txt too)
  ...(!isIndexableDeploy && { robots: noIndex }),
  // Search Console / Bing Webmaster Tools ownership checks (HTML tag method)
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  // Home-screen app on iOS (the manifest covers Android and desktop)
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_THEME_COLOR,
  // Lets the installed app draw under the notch; pages pad with
  // env(safe-area-inset-*) where needed. Pinch zoom stays enabled.
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body
        className={`${comfortaa.variable} ${comicNeue.variable} ${baloo.variable} ${poppins.variable} font-sans antialiased`}
      >
        {/* Who the store is and how to search it (search engines, AI) */}
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <SpeedInsights />
        {children}
        <Toaster />
        <RegisterServiceWorker />
        <OfflineBanner />
        {/* Facebook Pixel + Google Analytics: load only after the visitor
            accepts cookies, and never track the admin (features/analytics) */}
        <Suspense fallback={null}>
          <PageViews />
        </Suspense>
        <ConsentBanner />
      </body>
    </html>
  );
}
