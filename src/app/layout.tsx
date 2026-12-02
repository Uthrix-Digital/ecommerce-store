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
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';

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
        {children}
        <Toaster />
        <RegisterServiceWorker />
        <OfflineBanner />
      </body>
    </html>
  );
}
