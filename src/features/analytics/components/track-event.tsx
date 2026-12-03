'use client';

import { useEffect, useRef } from 'react';
import { useConsent } from '@/features/analytics/consent';
import { StoreEvent, track } from '@/features/analytics/track';

// Sends one store event when a server-rendered page is shown, e.g. view_item
// on a product page. Fires again only if the event changes, and fires late if
// the visitor accepts cookies while on the page.
//
// `once` names an event that must count a single time per browser, however
// often the page is opened (a purchase): it is remembered in localStorage.
// The order id also lets Meta and GA drop duplicates on their side.
const TrackEvent = ({ event, once }: { event: StoreEvent; once?: string }) => {
  const consent = useConsent();
  const sent = useRef<string | null>(null);
  const key = JSON.stringify(event);

  useEffect(() => {
    if (consent !== 'granted' || sent.current === key) return;
    sent.current = key;

    if (once) {
      const storageKey = `track:${event.name}:${once}`;
      try {
        if (localStorage.getItem(storageKey)) return;
        localStorage.setItem(storageKey, '1');
      } catch {
        // Storage blocked: the trackers still drop duplicates by order id
      }
    }

    track(event);
    // `key` stands in for event
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consent, key, once]);

  return null;
};

export default TrackEvent;
