import { cn } from '@/lib/utils';

// Phones only: a bar pinned to the bottom of the screen for the page's main
// action (Add to bag, Checkout). `withTabBar` sits it on top of the tab bar;
// without it, it sits at the bottom edge (checkout has no tab bar).
// The page must leave room for it, e.g. `max-md:!pb-28` on its wrapper.
const MobileActionBar = ({
  children,
  className,
  withTabBar = true,
}: {
  children: React.ReactNode;
  className?: string;
  withTabBar?: boolean;
}) => {
  return (
    <div
      data-mobile-action-bar
      className={cn(
        'fixed inset-x-0 z-30 border-t border-brand-line bg-white/95 px-4 py-3 backdrop-blur md:hidden',
        withTabBar
          ? 'bottom-tabbar'
          : 'bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
        className
      )}
    >
      {children}
    </div>
  );
};

export default MobileActionBar;
