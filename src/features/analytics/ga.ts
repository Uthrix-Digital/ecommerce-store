// Browser-only module: import it from client components only.
//
// Google Analytics 4 (gtag.js). Nothing loads until the visitor accepts
// cookies and NEXT_GA_MEASUREMENT_ID is set. Send events through track()
// (features/analytics/track.ts), not from here.
//
// Page views are GA's own: `config` counts the first page, and Enhanced
// measurement's "Page changes based on browser history events" (on by default
// in the data stream) counts App Router navigations. Leave that setting on.
import { GA_MEASUREMENT_ID, isGaEnabled } from '@/config/analytics';
import { readConsent } from '@/features/analytics/consent';

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const disableKey = `ga-disable-${GA_MEASUREMENT_ID}`;

function loadGa(): Gtag | null {
  if (!isGaEnabled || readConsent() !== 'granted') return null;
  if (window.gtag) return window.gtag;

  window.dataLayer = window.dataLayer || [];
  // gtag.js reads the `arguments` object itself; an array is ignored
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const gtag = window.gtag;

  gtag('js', new Date());
  // Analytics only: no Google Ads signals or ad personalisation
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('config', GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  return gtag;
}

// Loads GA if allowed (its config sends the page view); used on navigation
export function ensureGa() {
  try {
    loadGa();
  } catch {
    // Tracking must never break the page
  }
}

export function gaEvent(name: string, params?: Record<string, unknown>) {
  try {
    loadGa()?.('event', name, params ?? {});
  } catch {
    // Tracking must never break the page
  }
}

// After a visitor changes their mind. GA keeps counting history changes on
// its own once loaded, so a refusal also sets Google's opt-out flag, which
// stops every hit from this page.
export function setGaConsent(granted: boolean) {
  if (!isGaEnabled) return;
  (window as unknown as Record<string, boolean>)[disableKey] = !granted;
  window.gtag?.('consent', 'update', {
    analytics_storage: granted ? 'granted' : 'denied',
  });
}
