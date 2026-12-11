import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Quicksand, Figtree } from 'next/font/google';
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
import { organizationJsonLd, websiteJsonLd } from '@/lib/structured-data';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { cn } from '@/lib/utils';

const figtree = Figtree({ subsets: ['latin'], variable: '--font-sans' });

// The storefront's one typeface: rounded and friendly, readable at small
// sizes. Headings, prices and body text all use it (tailwind.config.ts).
const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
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
    <html lang='en' className={cn('font-sans', figtree.variable)}>
      <body className={`${quicksand.variable} font-sans antialiased`}>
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
