// Rules for the "install the app" prompt (client-safe, no browser globals, so
// it can be unit tested). The UI is features/pwa/components/install-prompt.tsx.

export const INSTALL_STORAGE_KEYS = {
  visits: 'pwa:visits',
  engaged: 'pwa:engaged',
  dismissedAt: 'pwa:install-dismissed-at',
} as const;

// sessionStorage flag so a visit is counted once per browser session
export const VISIT_COUNTED_KEY = 'pwa:visit-counted';

export const DISMISS_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

// Pages with their own bottom action bar (buy bar, checkout bar), where a
// banner would cover it
const HIDDEN_PATH_PREFIXES = ['/product/', '/bag'];

export type InstallPlatform =
  // Chromium on Android: the browser offers a real install prompt
  | 'prompt'
  // iOS: no install API, only Share > Add to Home Screen
  | 'ios'
  | 'unsupported';

export function detectPlatform({
  userAgent,
  hasInstallPrompt,
}: {
  userAgent: string;
  hasInstallPrompt: boolean;
}): InstallPlatform {
  if (hasInstallPrompt) return 'prompt';
  if (/iPhone|iPod|iPad/.test(userAgent)) return 'ios';
  return 'unsupported';
}

export function isPathAllowed(pathname: string) {
  return !HIDDEN_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

// Not on a first visit: wait for a second visit or a first add-to-bag, and
// stay quiet for DISMISS_DAYS after the visitor closes it
export function shouldOfferInstall({
  visits,
  engaged,
  dismissedAt,
  now,
}: {
  visits: number;
  engaged: boolean;
  dismissedAt: number | null;
  now: number;
}) {
  if (dismissedAt !== null && now - dismissedAt < DISMISS_DAYS * DAY_MS) {
    return false;
  }
  return engaged || visits >= 2;
}
