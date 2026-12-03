import type { Metadata } from 'next';
import { noIndex } from '@/lib/metadata';

// Sign-in, sign-up and reset pages have nothing to share or rank.
export const metadata: Metadata = { robots: noIndex };

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className='flex-center min-h-screen w-full'>{children}</div>;
}
