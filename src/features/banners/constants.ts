// How long each home page hero slide stays before the next one slides in
export const HERO_AUTOPLAY_MS = 5000;

// The hero's frame on md+ screens and, when a slide has one, its mobile image.
// Images are cropped to fill these, so upload at (or near) these sizes.
export const HERO_DESKTOP_SIZE = { width: 1920, height: 600 };
export const HERO_MOBILE_SIZE = { width: 800, height: 600 };

// "Recent photoshoots" tiles are square: 4 across on md+, 2 on phones
export const GALLERY_PHOTO_SIZE = { width: 800, height: 800 };

// Featured banners are 590 × 338 on desktop, two side by side. Upload at
// twice that so they stay sharp on high-density screens.
export const FEATURED_BANNER_SIZE = { width: 1180, height: 676 };

export const FEATURED_BANNER_LAYOUT_LABELS = {
  CLOUD: 'Title in a cloud (whole banner is the link)',
  TEXT_RIGHT: 'Text and button on the right',
} as const;

// Side cards fill the space beside the hero and the service tiles: about
// 280 × 520 on a 1920px screen, narrower on smaller wide screens (the sides
// are cropped). Upload at twice that so they stay sharp.
export const SIDE_BANNER_SIZE = { width: 560, height: 1040 };

export const SIDE_BANNER_SIDE_LABELS = {
  LEFT: 'Left of the hero',
  RIGHT: 'Right of the hero',
} as const;
