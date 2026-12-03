'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from '@/features/analytics/consent';
import { isTrackedPath } from '@/features/analytics/constants';
import { trackPixel } from '@/features/analytics/pixel';

// Last URL counted, so React's dev double-run of effects and re-renders of
// the same URL don't send two PageViews.
let lastPageView: string | null = null;

// Sends a PageView for every page the visitor sees. The App Router changes
// pages without reloading, so this follows the URL instead of relying on the
// pixel's own load-time PageView. Mounted once in the root layout, inside a
// Suspense boundary (useSearchParams).
const FacebookPixel = () => {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const consent = useConsent();

  useEffect(() => {
    if (consent !== 'granted' || !isTrackedPath(pathname)) return;
    const url = search ? `${pathname}?${search}` : pathname;
    if (url === lastPageView) return;
    lastPageView = url;
    trackPixel('PageView');
  }, [consent, pathname, search]);

  return null;
};

export default FacebookPixel;
