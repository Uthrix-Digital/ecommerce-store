import { isIndexableDeploy } from '@/lib/metadata';

// Markdown served as plain text: browsers show it, and llms.txt readers
// expect it. Previews add X-Robots-Tag so a dev. copy never ends up in an
// index.
export function textResponse(body: string) {
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      ...(!isIndexableDeploy && { 'X-Robots-Tag': 'noindex' }),
    },
  });
}
