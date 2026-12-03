// Facebook (Meta) Pixel. Set NEXT_FB_PIXEL_ID per Vercel environment
// (Events Manager → Data sources → the pixel's ID). Unset, the pixel never
// loads and the cookie banner never shows, so local dev and previews send
// nothing unless you set it there. It reaches the browser through `env` in
// next.config.ts (it has no NEXT_PUBLIC_ prefix), so keep it listed there.
export const FB_PIXEL_ID = process.env.NEXT_FB_PIXEL_ID?.trim() ?? '';

export const isPixelEnabled = /^\d+$/.test(FB_PIXEL_ID);
