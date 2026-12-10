import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/metadata';

// Pure, so it is unit-tested; app/sitemap.ts feeds it from the database.

// Pages with no date of their own: no lastModified (Google ignores a
// lastmod that is always "now").
const FIXED_PAGES = [
  '/blog',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
];

export type SitemapProduct = {
  slug: string;
  // null when the product's category is hidden (no listing to index)
  categorySlug: string | null;
  images: string[];
  updatedAt: Date;
};

// The one indexable view of a category, by its slug (see the search page's
// metadata)
export function categoryPath(slug: string) {
  return `/search?category=${encodeURIComponent(slug)}`;
}

const latest = (dates: Date[]) =>
  dates.length
    ? new Date(Math.max(...dates.map((d) => d.getTime())))
    : undefined;

export function buildSitemap({
  products,
  posts,
}: {
  products: SitemapProduct[];
  posts: { slug: string; date: string }[];
}): MetadataRoute.Sitemap {
  const newest = latest(products.map((p) => p.updatedAt));

  const categories = new Map<string, Date[]>();
  for (const p of products) {
    if (!p.categorySlug) continue;
    categories.set(p.categorySlug, [
      ...(categories.get(p.categorySlug) ?? []),
      p.updatedAt,
    ]);
  }

  return [
    { url: absoluteUrl('/'), lastModified: newest },
    { url: absoluteUrl('/search'), lastModified: newest },
    ...[...categories].map(([slug, dates]) => ({
      url: absoluteUrl(categoryPath(slug)),
      lastModified: latest(dates),
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/product/${p.slug}`),
      lastModified: p.updatedAt,
      // Image sitemap: product photos can show in Google Images
      images: p.images.map((src) => absoluteUrl(src)),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(`${post.date}T00:00:00Z`),
    })),
    ...FIXED_PAGES.map((path) => ({ url: absoluteUrl(path) })),
  ];
}
