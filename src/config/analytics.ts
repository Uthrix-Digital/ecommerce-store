// Tracking IDs, set per Vercel environment. Unset, that tracker never loads;
// with neither set the cookie banner never shows either, so local dev and
// previews send nothing unless you set them there. Neither has a NEXT_PUBLIC_
// prefix: they reach the browser through `env` in next.config.ts, so keep
// them listed there.

// Facebook (Meta) Pixel: Events Manager → Data sources → the pixel's ID.
export const FB_PIXEL_ID = process.env.NEXT_FB_PIXEL_ID?.trim() ?? '';
export const isPixelEnabled = /^\d+$/.test(FB_PIXEL_ID);

// Google Analytics 4: Admin → Data streams → the web stream's Measurement ID.
export const GA_MEASUREMENT_ID =
  process.env.NEXT_GA_MEASUREMENT_ID?.trim().toUpperCase() ?? '';
export const isGaEnabled = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID);

// Any tracker configured: the cookie banner asks only then
export const isTrackingEnabled = isPixelEnabled || isGaEnabled;
