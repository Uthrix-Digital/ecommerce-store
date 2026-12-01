import 'server-only';

import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

// Neon Object Storage. The bucket is declared in neon.ts and is private; the
// adapter reads AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3
// and AWS_REGION, which `neon deploy` / `neon env pull` write into .env.
// Buckets branch with the database, so each Neon branch has its own files.
export const BUCKET = 'uploads';

export const files = new Files({ adapter: neon({ bucket: BUCKET }) });

// Files are served by app/api/files/[...key]/route.ts. The database stores
// this app-relative path (not a bucket URL), so it works on every branch and
// in emails (lib/email/purchase-receipt.tsx prefixes the site URL).
export const FILES_ROUTE = '/api/files';

// Only keys under these prefixes are served publicly by the route. Anything
// else in the bucket (e.g. future private documents) stays private.
export const PUBLIC_PREFIXES = ['products/'] as const;

export function fileUrl(key: string) {
  return `${FILES_ROUTE}/${key}`;
}

// The bucket key behind an app file URL, or null for anything else
// (local /images/... paths, legacy UploadThing URLs).
export function keyFromFileUrl(url: string) {
  const prefix = `${FILES_ROUTE}/`;
  if (!url.startsWith(prefix)) return null;
  const key = url.slice(prefix.length);
  return isPublicKey(key) ? key : null;
}

export function isPublicKey(key: string) {
  return (
    PUBLIC_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
    !key.split('/').some((part) => part === '' || part === '.' || part === '..')
  );
}

export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;

// SVG is left out on purpose: it can carry scripts.
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

export function imageExtension(contentType: string) {
  return IMAGE_TYPES[contentType];
}

// Keys never change once written (new upload → new key), so files can be
// cached forever by browsers, the CDN and next/image.
export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
