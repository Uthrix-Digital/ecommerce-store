import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import MobileTabBar from '@/components/mobile/mobile-tab-bar';
import InstallPrompt from '@/features/pwa/components/install-prompt';

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='flex min-h-dvh flex-col pb-tabbar md:pb-0'>
      <Header />
      <main className='flex-1'>{children}</main>
      <Footer />
      <MobileTabBar />
      <InstallPrompt />
    </div>
  );
}
