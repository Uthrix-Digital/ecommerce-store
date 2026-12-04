import { getSession } from '@/lib/auth/guards';
import { getMyWatchlistEntries } from '@/features/watchlist/queries';
import { WatchlistProvider } from '@/features/watchlist/components/watchlist-provider';

// Wraps the storefront and account layouts so every heart button and the
// header count share the user's saved products.
const WatchlistRoot = async ({ children }: { children: React.ReactNode }) => {
  const [session, entries] = await Promise.all([
    getSession(),
    getMyWatchlistEntries(),
  ]);

  return (
    <WatchlistProvider entries={entries} signedIn={!!session}>
      {children}
    </WatchlistProvider>
  );
};

export default WatchlistRoot;
