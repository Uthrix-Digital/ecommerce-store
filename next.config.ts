import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Product image uploads (features/products/actions.ts) allow 4 MB files
    serverActions: { bodySizeLimit: '5mb' },
    // Offline detection for useOffline() (features/pwa/use-offline.ts).
    // A navigation or server action that fails for lack of network waits
    // and retries once the connection is back.
    useOffline: true,
  },
  images: {
    remotePatterns: [
      {
        // Legacy UploadThing images. Remove once scripts/migrate-uploadthing.mjs
        // has run on every Neon branch (no utfs.io/ufs.sh URLs left).
        protocol: 'https',
        hostname: 'utfs.io',
        port: '',
      },
      {
        protocol: 'https',
        hostname: '*.ufs.sh',
        port: '',
      },
      {
        // Google profile pictures (User.image for Google sign-ins)
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
      },
    ],
  },
  // The cart was renamed to "bag"; keep old links and bookmarks working
  async redirects() {
    return [{ source: '/cart', destination: '/bag', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // The PWA service worker: always revalidated so a new version is
        // picked up on the next visit, and limited to same-origin scripts
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
