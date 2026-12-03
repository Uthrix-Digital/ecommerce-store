// Browser-only module: import it from client components only.
//
// Google Tag Manager. Google's install snippet goes in <head> on every page;
// here the same container loads only after the visitor accepts cookies (and
// NEXT_GTM_ID is set), like the other trackers. Store events reach it as
// GA4-style dataLayer events (events.ts toDataLayer) through track().
//
// In the GTM workspace:
// - For page views, use the built-in "History Change" trigger, or let a
//   Google tag (GA4) count them with Enhanced measurement: the App Router
//   changes pages without a reload.
// - Ecommerce events arrive as `add_to_cart`, `purchase`… with an
//   `ecommerce` object: a GA4 event tag can use "Send ecommerce data".
import { GTM_ID, isGtmEnabled } from '@/config/analytics';
import { readConsent } from '@/features/analytics/consent';

let loaded = false;

function dataLayer() {
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}

// Consent commands must reach the dataLayer as gtag() calls, i.e. as an
// `arguments` object; GTM ignores the same values pushed as an array.
const gtagCommand = function () {
  // eslint-disable-next-line prefer-rest-params
  dataLayer().push(arguments);
} as (...args: unknown[]) => void;

function loadGtm() {
  if (!isGtmEnabled || readConsent() !== 'granted') return false;
  if (loaded) return true;
  loaded = true;

  // Same consent as GA4 (ga.ts): analytics yes, Google ad features off.
  // Tags in the container that honour consent mode follow these.
  gtagCommand('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  dataLayer().push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
  return true;
}

// Loads the container if allowed; used on navigation
export function ensureGtm() {
  try {
    loadGtm();
  } catch {
    // Tracking must never break the page
  }
}

export function gtmPush(entry: Record<string, unknown>) {
  try {
    if (!loadGtm()) return;
    // GA4 ecommerce: clear the previous event's ecommerce object first, or
    // GTM merges its items into this one
    if ('ecommerce' in entry) dataLayer().push({ ecommerce: null });
    dataLayer().push(entry);
  } catch {
    // Tracking must never break the page
  }
}

// After a visitor changes their mind. A loaded container can't be unloaded,
// so this updates consent mode: tags set to require analytics_storage stop.
export function setGtmConsent(granted: boolean) {
  if (!isGtmEnabled || !loaded) return;
  gtagCommand('consent', 'update', {
    analytics_storage: granted ? 'granted' : 'denied',
  });
}
