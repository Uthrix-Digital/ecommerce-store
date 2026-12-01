// Store identity and contact details, used across the app (metadata, header,
// footer, contact/legal pages, emails). Name, description and URL can be
// overridden per environment with the NEXT_PUBLIC_* env vars.
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'Prostore',
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    'A modern ecommerce store built with Next.js',
  tagline:
    'Thoughtfully chosen toys that help little ones play, learn and grow.',
  url: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  // Online-only store: no physical address.
  contact: {
    email: 'info@example.com',
    phone: '123-456-7868',
    hours: {
      days: 'Monday to Friday',
      time: '10am - 6pm (New York time)',
    },
  },
  socials: {
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    facebook: 'https://facebook.com',
    pinterest: 'https://pinterest.com',
  },
} as const;

export type SiteConfig = typeof siteConfig;

export const emailHref = `mailto:${siteConfig.contact.email}`;
export const phoneHref = `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, '')}`;
