// Browser-only module: import it from client components only.
import { useSyncExternalStore } from 'react';
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  Consent,
  parseConsent,
} from '@/features/analytics/constants';

const listeners = new Set<() => void>();

export function readConsent(): Consent | null {
  if (typeof document === 'undefined') return null;
  return parseConsent(document.cookie);
}

// null clears the choice, so the banner asks again
export function writeConsent(value: Consent | null) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = value
    ? `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`
    : `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// undefined while server rendering and hydrating (not known yet), null when
// the visitor hasn't answered, else their answer.
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, readConsent, () => undefined);
}
