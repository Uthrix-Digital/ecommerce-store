'use client';

import { useEffect, useRef } from 'react';
import { useConsent } from '@/features/analytics/consent';
import {
  PixelEvent,
  PixelParams,
  trackPixel,
} from '@/features/analytics/pixel';

// Sends one pixel event when a server-rendered page is shown, e.g.
// ViewContent on a product page. Fires again only if the params change, and
// fires late if the visitor accepts cookies while on the page.
//
// `once` names an event that must count a single time per browser, however
// often the page is opened (a Purchase): it is remembered in localStorage and
// also sent as the eventID so Meta can drop duplicates.
const TrackEvent = ({
  event,
  params,
  once,
}: {
  event: PixelEvent;
  params?: PixelParams;
  once?: string;
}) => {
  const consent = useConsent();
  const sent = useRef<string | null>(null);
  const key = JSON.stringify([event, params ?? null]);

  useEffect(() => {
    if (consent !== 'granted' || sent.current === key) return;
    sent.current = key;

    if (once) {
      const storageKey = `fbp:${event}:${once}`;
      try {
        if (localStorage.getItem(storageKey)) return;
        localStorage.setItem(storageKey, '1');
      } catch {
        // Storage blocked: the eventID still lets Meta drop duplicates
      }
      trackPixel(event, params, { eventID: once });
      return;
    }

    trackPixel(event, params);
    // `key` stands in for event + params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consent, key, once]);

  return null;
};

export default TrackEvent;
