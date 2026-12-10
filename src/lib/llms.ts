// /llms.txt and /llms-full.txt: the store in plain Markdown for AI
// assistants (https://llmstxt.org). Pure, so it is unit-tested; the route
// handlers in app/llms.txt and app/llms-full.txt feed it from the database.
// Every fact comes from config or the pricing constants, never retyped.
import { siteConfig } from '@/config/site';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '@/features/bag/pricing';
import { absoluteUrl, toMetaDescription } from '@/lib/metadata';
import { categoryPath } from '@/lib/sitemap';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';

export type LlmsProduct = {
  name: string;
  slug: string;
  category: string;
  // null when the category is hidden: not listed under Categories
  categorySlug: string | null;
  brand: string;
  description: string;
  price: string;
  stock: number;
  rating: string | number;
  numReviews: number;
};

// llms.txt lists this many products; the full catalogue is in llms-full.txt
export const LLMS_PRODUCT_LIMIT = 50;

const link = (label: string, path: string) =>
  `[${label.replace(/[[\]]/g, '')}](${absoluteUrl(path)})`;

const availability = (p: LlmsProduct) =>
  p.stock > 0 ? 'in stock' : 'out of stock';

function header() {
  const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
  const fee = formatCurrency(SHIPPING_FEE, { cents: false });
  const { contact } = siteConfig;

  return [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.name} is an online-only children's toy store delivering across ${siteConfig.country.name}. ${siteConfig.tagline} Prices are in Sri Lankan rupees (LKR) and orders are paid in cash on delivery or by bank transfer.`,
    '',
    '## Shopping facts',
    '',
    `- Delivery: anywhere in ${siteConfig.country.name}, to the address given at checkout. Shipping is ${fee} per order, free on orders over ${free}.`,
    '- Payment: cash on delivery, or bank transfer (bank details are shown on the order page after ordering; the customer uploads the payment slip there or sends it on WhatsApp). No card payments.',
    '- Tax: none is added at checkout; customers pay product prices plus shipping.',
    `- Returns: within ${RETURN_WINDOW_DAYS} days of delivery; unused items in original packaging, faulty or damaged items replaced or refunded in full. ${link('Terms', '/terms-and-conditions#returns')}`,
    '- Ordering: customers need an account to check out.',
    `- Contact: ${contact.email}, ${contact.phone} (${contact.hours.days}, ${contact.hours.time}). ${link('Contact page', '/contact')}`,
  ];
}

function categories(products: LlmsProduct[]) {
  const counts = new Map<string, { name: string; count: number }>();
  for (const p of products) {
    if (!p.categorySlug) continue;
    const entry = counts.get(p.categorySlug);
    counts.set(p.categorySlug, {
      name: p.category,
      count: (entry?.count ?? 0) + 1,
    });
  }
  return [
    '## Categories',
    '',
    ...[...counts].map(
      ([slug, { name, count }]) =>
        `- ${link(name, categoryPath(slug))}: ${count} ${count === 1 ? 'product' : 'products'}`
    ),
  ];
}

const pages = [
  '## Help',
  '',
  `- ${link('FAQ', '/faq')}: delivery, payment, order status and cancellations`,
  `- ${link('Terms and conditions', '/terms-and-conditions')}: prices, shipping, returns and refunds`,
  `- ${link('Privacy policy', '/privacy-policy')}`,
  `- ${link('Blog', '/blog')}: play ideas and toy tips`,
];

export function buildLlmsTxt(products: LlmsProduct[]) {
  const shown = products.slice(0, LLMS_PRODUCT_LIMIT);
  return [
    ...header(),
    '',
    ...categories(products),
    '',
    '## Products',
    '',
    ...shown.map(
      (p) =>
        `- ${link(p.name, `/product/${p.slug}`)}: ${formatCurrency(p.price)}, ${availability(p)}. ${toMetaDescription(p.description, 120)}`
    ),
    '',
    ...pages,
    '',
    '## Optional',
    '',
    `- ${link('Full product catalogue', '/llms-full.txt')}: every product with price, availability and description`,
    `- ${link('Sitemap', '/sitemap.xml')}`,
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(products: LlmsProduct[]) {
  return [
    ...header(),
    '',
    `## Catalogue (${products.length} products)`,
    '',
    ...products.flatMap((p) => [
      `### ${p.name}`,
      '',
      `- URL: ${absoluteUrl(`/product/${p.slug}`)}`,
      `- Price: ${formatCurrency(p.price)} (${availability(p)})`,
      `- Category: ${p.category}`,
      `- Brand: ${p.brand}`,
      ...(p.numReviews > 0
        ? [
            `- Rating: ${Number(p.rating).toFixed(1)} out of 5 (${p.numReviews} ${p.numReviews === 1 ? 'review' : 'reviews'})`,
          ]
        : []),
      '',
      p.description.trim(),
      '',
    ]),
  ].join('\n');
}
