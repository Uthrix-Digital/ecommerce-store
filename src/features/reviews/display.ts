// Pure helpers for showing a review on the home page (client-safe).

// "Jessica Perera" -> "Jessica P.". The public carousel never shows a
// customer's full name unless an admin types one in.
export function publicReviewerName(name: string | null | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0 || parts[0] === 'NO_NAME') return 'Happy parent';
  const [first, ...rest] = parts;
  const last = rest.at(-1);
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

// What the carousel shows: the admin's overrides, else the customer's own
// words and a shortened name
export function featuredReviewContent(review: {
  description: string;
  featuredQuote: string | null;
  displayName: string | null;
  user: { name: string } | null;
}) {
  return {
    quote: review.featuredQuote?.trim() || review.description.trim(),
    name: review.displayName?.trim() || publicReviewerName(review.user?.name),
  };
}

// Initial for the avatar fallback when the customer has no photo
export function nameInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

// Profile pictures next/image may load: our own files and Google sign-in
// photos (next.config.ts remotePatterns). Anything else falls back to the
// initial, so an unexpected host can't break the home page.
export function safeAvatar(src: string | null | undefined) {
  if (!src) return null;
  if (src.startsWith('/') && !src.startsWith('//')) return src;
  if (src.startsWith('https://lh3.googleusercontent.com/')) return src;
  return null;
}
