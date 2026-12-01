import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Product image uploads (features/products/actions.ts) allow 4 MB files
    serverActions: { bodySizeLimit: '5mb' },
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
};

export default nextConfig;
