// How many curated reviews the home page carousel shows at most
export const HOME_REVIEWS_LIMIT = 12;

// The carousel card fits about three lines, so keep home page quotes short
export const FEATURED_QUOTE_MAX = 200;
export const DISPLAY_NAME_MAX = 40;

// Filters on /admin/reviews (?show=)
export const ADMIN_REVIEW_FILTERS = ['all', 'featured'] as const;
export type AdminReviewFilter = (typeof ADMIN_REVIEW_FILTERS)[number];

// The home page's featured reviews are cached across requests under this
// tag; review actions that can change them clear it. Expires after a few
// minutes too (a customer can change their name or photo).
export const FEATURED_REVIEWS_CACHE_TAG = 'featured-reviews';
export const FEATURED_REVIEWS_CACHE_SECONDS = 300;
