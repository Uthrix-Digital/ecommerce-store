// Posts per page on /blog
export const BLOG_PAGE_SIZE = 4;

// Posts in the sidebar's "Recent Posts"
export const BLOG_RECENT_LIMIT = 3;

// Posts in the home page's "Latest articles" section
export const HOME_BLOG_LIMIT = 4;

// Storefront blog reads are cached under this tag (features/blog/queries.ts)
// and refreshed at once by every admin change (features/blog/actions.ts).
// The time limit is only a safety net.
export const BLOG_CACHE_TAG = 'blog';
export const BLOG_CACHE_SECONDS = 3600;

// Offered in the admin form's category box. Any other category can be typed;
// the store's sidebar lists the categories its published posts use.
export const BLOG_SUGGESTED_CATEGORIES = [
  'Education and Development',
  'Toy Safety',
  'Toy Trends',
  'Customer Stories',
  'Events and Promotions',
];

// Cover images show at 594 × 320 on the list and full width on the post
export const BLOG_IMAGE_SIZE = { width: 1188, height: 640 };
