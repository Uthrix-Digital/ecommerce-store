import type { Metadata } from 'next';
import { Baloo_Bhaina_2, Comfortaa, Comic_Neue, Poppins } from 'next/font/google';
import '@/assets/styles/globals.css';
import { APP_DESCRIPTION, APP_NAME, SERVER_URL } from '@/config';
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
    template: `%s | ${APP_NAME}`,
    default: APP_NAME,
  },
  description: APP_DESCRIPTION,
  metadataBase: new URL(SERVER_URL),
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
