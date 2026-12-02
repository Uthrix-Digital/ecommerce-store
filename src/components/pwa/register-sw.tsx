'use client';

import { useEffect } from 'react';
// Imported here (root layout) so the install event is caught on every page,
// even before the install banner mounts
import '@/features/pwa/install-store';

// Registers public/sw.js in production builds. In `next dev` it removes any
// worker left over from a production run on the same origin, so dev pages
// and HMR are never served through it.
const RegisterServiceWorker = () => {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((reg) => reg.unregister()))
        .catch(() => undefined);
      return;
    }

    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((error) => {
        console.warn('Service worker registration failed', error);
      });
  }, []);

  return null;
};

export default RegisterServiceWorker;
