// Category images show as uploaded in the home page's "Shop by category"
// (up to 160 px wide): the whole picture, background shape included.
// Square images with a transparent background look best.
export const CATEGORY_ICON_SIZE = { width: 400, height: 400 };

// The store's category list (getStoreCategories) is cached across requests
// under this tag. Category and product admin actions clear it; it also
// expires after a few minutes, as it depends on which categories have
// products.
export const CATEGORIES_CACHE_TAG = 'store-categories';
export const CATEGORIES_CACHE_SECONDS = 300;
