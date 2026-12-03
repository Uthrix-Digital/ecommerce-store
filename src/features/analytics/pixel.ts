// Browser-only module: import it from client components only.
//
// The Facebook (Meta) Pixel. Nothing loads, and no call does anything, until
// the visitor accepts cookies (features/analytics/consent.ts) and
// NEXT_FB_PIXEL_ID is set. Callers use track() (track.ts), which sends to
// every tracker. Never pass personal data (name, email,
// phone, address) in params: only product ids, amounts and the search text.
import { FB_PIXEL_ID, isPixelEnabled } from '@/config/analytics';
import { currencyConfig } from '@/config/currency';
import { readConsent } from '@/features/analytics/consent';

type FbqArgs = unknown[];
interface Fbq {
  (...args: FbqArgs): void;
  callMethod?: (...args: FbqArgs) => void;
  queue: FbqArgs[];
  push: Fbq;
  loaded: boolean;
  version: string;
}

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const SCRIPT_SRC = 'https://connect.facebook.net/en_US/fbevents.js';

// Meta's base code, written out: a stub that queues calls until fbevents.js
// has loaded and takes over. Created on first use, so an event fired before
// the page's PageView still reaches the pixel.
function loadPixel(): Fbq | null {
  if (!isPixelEnabled || readConsent() !== 'granted') return null;
  if (window.fbq) return window.fbq;

  const fbq = function (...args: FbqArgs) {
    // A method call, so `this` is fbq, as in Meta's snippet
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq ??= fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = SCRIPT_SRC;
  document.head.appendChild(script);

  fbq('init', FB_PIXEL_ID);
  return fbq;
}

export type PixelEvent =
  | 'PageView'
  | 'ViewContent'
  | 'Search'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'AddPaymentInfo'
  | 'Purchase';

export type PixelParams = {
  content_ids?: string[];
  content_name?: string;
  content_category?: string;
  content_type?: 'product';
  contents?: { id: string; quantity: number }[];
  num_items?: number;
  search_string?: string;
  value?: number;
  currency?: string;
};

export function trackPixel(
  event: PixelEvent,
  params?: PixelParams,
  // eventID lets Meta drop a duplicate (e.g. a later server-side event)
  options?: { eventID?: string }
) {
  try {
    const fbq = loadPixel();
    if (!fbq) return;
    const withCurrency =
      params?.value !== undefined
        ? { currency: currencyConfig.code, ...params }
        : params;
    if (options) fbq('track', event, withCurrency ?? {}, options);
    else if (withCurrency) fbq('track', event, withCurrency);
    else fbq('track', event);
  } catch {
    // Tracking must never break the page
  }
}

// After a visitor changes their mind: stop (or restart) sending. Only matters
// for a pixel already loaded on this page; otherwise loadPixel decides.
export function setPixelConsent(granted: boolean) {
  window.fbq?.('consent', granted ? 'grant' : 'revoke');
}
