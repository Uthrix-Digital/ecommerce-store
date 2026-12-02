// Browser-only module: import it from client components only.
import { INSTALL_STORAGE_KEYS } from '@/features/pwa/install';

// Chromium's install event (not in the TS DOM types)
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Chrome fires `beforeinstallprompt` once, shortly after load, possibly
// before the prompt component mounts. This module starts listening as soon
// as it is imported (the root layout's RegisterServiceWorker imports it) and
// keeps the event for useSyncExternalStore subscribers.
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Keep Chrome's mini-infobar away; our banner offers it instead
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
}

export const installPromptStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => deferred,
  getServerSnapshot: () => null,
  // The event can be used once; Chrome fires a new one if it may ask again
  clear() {
    deferred = null;
    notify();
  },
};

// Called after a successful add-to-bag: a sign of interest, so the install
// banner may show from now on (see shouldOfferInstall)
export const ENGAGED_EVENT = 'pwa:engaged';

export function markInstallEngagement() {
  try {
    if (localStorage.getItem(INSTALL_STORAGE_KEYS.engaged)) return;
    localStorage.setItem(INSTALL_STORAGE_KEYS.engaged, '1');
    window.dispatchEvent(new Event(ENGAGED_EVENT));
  } catch {
    // Storage blocked (private mode): just don't offer the app
  }
}
