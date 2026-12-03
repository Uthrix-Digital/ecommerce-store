import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

// Open Graph fields every page shares. A page that sets its own `openGraph`
// replaces the parent's object (Next merges metadata one level deep), so
// spread this in first. og:title / og:description fall back to the page's
// title and description, so pages only set them to say something different.
export const baseOpenGraph = {
  siteName: siteConfig.name,
  locale: 'en_LK',
  type: 'website',
} satisfies NonNullable<Metadata['openGraph']>;

// Pages that are personal, transactional or just a filtered view: keep them
// out of search results.
export const noIndex = {
  index: false,
  follow: false,
} satisfies Metadata['robots'];

// Meta descriptions are cut at about 160 characters; cut on a word.
export function toMetaDescription(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`;
}
