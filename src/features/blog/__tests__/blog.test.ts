import {
  formatPostDate,
  fromDbDate,
  parseTags,
  toDbDate,
  toParagraphs,
} from '@/features/blog/content';
import { insertBlogPostSchema } from '@/features/blog/schemas';

describe('toParagraphs', () => {
  it('splits on blank lines and keeps single line breaks', () => {
    expect(toParagraphs('One\nstill one\n\n\nTwo\r\n\r\nThree  ')).toEqual([
      'One\nstill one',
      'Two',
      'Three',
    ]);
  });

  it('ignores empty content', () => {
    expect(toParagraphs('  \n\n ')).toEqual([]);
  });
});

describe('parseTags', () => {
  it('trims, drops blanks and case-insensitive duplicates', () => {
    expect(parseTags(' Top Toy ,, tips  &  tricks, top toy,')).toEqual([
      'Top Toy',
      'tips & tricks',
    ]);
  });
});

describe('dates', () => {
  it('round-trips a calendar date through the DATE column', () => {
    expect(fromDbDate(toDbDate('2024-03-24'))).toBe('2024-03-24');
  });

  it('formats without shifting the day', () => {
    expect(formatPostDate('2024-03-24')).toBe('March 24, 2024');
  });
});

describe('insertBlogPostSchema', () => {
  const valid = {
    title: 'Toy trends this season',
    slug: 'toy-trends-this-season',
    excerpt: 'What families are loving right now.',
    content: 'Wooden toys are leading the way this season.',
    image: '/images/home/photo-4.jpg',
    category: 'Toy Trends',
    tags: 'Toy Trends, Top Toy',
    publishedAt: '2023-04-10',
    isPublished: true,
  };

  it('turns the tags line into a list', () => {
    expect(insertBlogPostSchema.parse(valid).tags).toEqual([
      'Toy Trends',
      'Top Toy',
    ]);
  });

  it('allows no tags', () => {
    expect(insertBlogPostSchema.parse({ ...valid, tags: '' }).tags).toEqual([]);
  });

  it.each([
    ['slug', 'Toy Trends!'],
    ['image', ''],
    ['publishedAt', '10/04/2023'],
    ['publishedAt', '2023-13-45'],
  ])('rejects a bad %s', (field, value) => {
    expect(
      insertBlogPostSchema.safeParse({ ...valid, [field]: value }).success
    ).toBe(false);
  });

  it('rejects more than 10 tags', () => {
    const tags = Array.from({ length: 11 }, (_, i) => `tag ${i}`).join(',');
    expect(insertBlogPostSchema.safeParse({ ...valid, tags }).success).toBe(
      false
    );
  });
});
