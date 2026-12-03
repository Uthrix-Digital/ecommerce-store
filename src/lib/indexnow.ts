import 'server-only';

import { siteConfig } from '@/config/site';
import { absoluteUrl, isIndexableDeploy } from '@/lib/metadata';

// IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and others
// that pages changed, so they recrawl in minutes rather than days. Bing's
// index also feeds ChatGPT search and Copilot. Google doesn't take part; it
// reads the sitemap.
//
// INDEXNOW_KEY: any 8-128 letters, digits or dashes, made up once per site
// (e.g. `openssl rand -hex 16`). It is public: /indexnow-key.txt serves it so
// the search engines can check the ping came from this site.
export const INDEXNOW_KEY = process.env.INDEXNOW_KEY?.trim() ?? '';
const isValidKey = /^[a-zA-Z0-9-]{8,128}$/.test(INDEXNOW_KEY);

export const isIndexNowEnabled = isValidKey && isIndexableDeploy;

const ENDPOINT = 'https://api.indexnow.org/indexnow';

// Fire and forget: a failure is logged and never reaches the admin
export async function notifyIndexNow(paths: string[]) {
  if (!isIndexNowEnabled || paths.length === 0) return;

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(siteConfig.url).host,
        key: INDEXNOW_KEY,
        keyLocation: absoluteUrl('/indexnow-key.txt'),
        urlList: [...new Set(paths)].map((path) => absoluteUrl(path)),
      }),
      signal: AbortSignal.timeout(5000),
    });
    // 200 and 202 both mean accepted
    if (!res.ok) console.warn(`IndexNow: ${res.status} ${res.statusText}`);
  } catch (error) {
    console.warn('IndexNow: request failed', error);
  }
}
