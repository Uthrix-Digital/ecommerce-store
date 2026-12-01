import type { Metadata } from 'next';
import {
  Baloo_Bhaina_2,
  Comfortaa,
  Comic_Neue,
  Poppins,
} from 'next/font/google';
import '@/assets/styles/globals.css';
import { siteConfig } from '@/config/site';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/toaster';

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
  metadataBase: new URL(siteConfig.url),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={`${comfortaa.variable} ${comicNeue.variable} ${baloo.variable} ${poppins.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute='class'
          defaultTheme='light'
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
