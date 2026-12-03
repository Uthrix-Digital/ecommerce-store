// Facebook (Meta) Pixel. Set NEXT_FB_PIXEL_ID per Vercel environment
// (Events Manager → Data sources → the pixel's ID). Unset, the pixel never
// loads and the cookie banner never shows, so local dev and previews send
// nothing unless you set it there.
export const FB_PIXEL_ID = process.env.NEXT_FB_PIXEL_ID?.trim() ?? '';

export const isPixelEnabled = /^\d+$/.test(FB_PIXEL_ID);
