'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useConsent } from '@/features/analytics/consent';
import { isTrackedPath } from '@/features/analytics/constants';
import { track } from '@/features/analytics/track';

// Last URL counted, so React's dev double-run of effects and re-renders of
// the same URL don't count a page twice.
let lastPageView: string | null = null;

// Counts every page the visitor sees. The App Router changes pages without
// reloading, so this follows the URL. Meta gets a PageView each time; GA is
// loaded on the first one and then counts pages itself (see ga.ts). Mounted
// once in the root layout, inside a Suspense boundary (useSearchParams).
const PageViews = () => {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const consent = useConsent();

  useEffect(() => {
    if (consent !== 'granted' || !isTrackedPath(pathname)) return;
    const url = search ? `${pathname}?${search}` : pathname;
    if (url === lastPageView) return;
    lastPageView = url;
    track({ name: 'page_view' });
  }, [consent, pathname, search]);

  return null;
};

export default PageViews;
