import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { BRAND_THEME_COLOR } from '@/config/pwa';

// Web app manifest, served at /manifest.webmanifest. With HTTPS and the
// service worker (public/sw.js) this makes the store installable.
// Icons come from scripts/generate-pwa-icons.mjs.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: BRAND_THEME_COLOR,
    categories: ['shopping', 'kids'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      { name: 'Shop', url: '/search?source=pwa' },
      { name: 'My bag', url: '/bag?source=pwa' },
      { name: 'My orders', url: '/user/profile?tab=orders&source=pwa' },
    ],
  };
}
