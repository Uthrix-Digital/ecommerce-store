import { INDEXNOW_KEY, isIndexNowEnabled } from '@/lib/indexnow';

// The IndexNow key file (lib/indexnow.ts): search engines fetch it to check
// that a ping really came from this site.
export const dynamic = 'force-dynamic';

export function GET() {
  if (!isIndexNowEnabled) return new Response('Not found', { status: 404 });
  return new Response(INDEXNOW_KEY, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
