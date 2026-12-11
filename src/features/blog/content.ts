// Client-safe helpers for post content and dates.

// Post content is plain text: a blank line starts a new paragraph, and a
// single line break stays a line break inside the paragraph.
export function toParagraphs(content: string) {
  return content
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

// "Wooden toys, Top Toy, wooden toys" → ['Wooden toys', 'Top Toy']
export function parseTags(value: string) {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of value.split(',')) {
    const tag = raw.trim().replace(/\s+/g, ' ');
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    tags.push(tag);
  }
  return tags;
}

// BlogPost.publishedAt is a Postgres DATE: Prisma reads and writes it as a
// Date at UTC midnight. The app passes 'YYYY-MM-DD' strings around.
export const toDbDate = (date: string) => new Date(`${date}T00:00:00Z`);
export const fromDbDate = (date: Date) => date.toISOString().slice(0, 10);

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
