'use client';

import { useOffline } from 'next/offline';

// The app's one entry point for "is the visitor offline?". It wraps Next's
// experimental useOffline (experimental.useOffline in next.config.ts), which
// notices failed requests and the browser's offline event, then checks the
// connection until it is back. If that API changes, swap it here only.
// Always false during SSR and hydration.
export function useIsOffline() {
  return useOffline();
}
