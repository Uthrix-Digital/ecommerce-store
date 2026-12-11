import { z } from 'zod';
import { parseTags } from '@/features/blog/content';

// Lower-case letters, digits and single dashes: the post's address, /blog/slug
export const BLOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const insertBlogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug must be at least 3 characters')
    .max(120)
    .regex(
      BLOG_SLUG_PATTERN,
      'Use lower-case letters, numbers and dashes, e.g. toy-safety-tips'
    ),
  excerpt: z
    .string()
    .trim()
    .min(10, 'Summary must be at least 10 characters')
    .max(400, 'Keep the summary under 400 characters'),
  content: z
    .string()
    .trim()
    .min(20, 'Write at least a short paragraph')
    .max(50_000),
  image: z.string().min(1, 'Add a cover image'),
  category: z
    .string()
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(60),
  // Typed as one comma-separated line; saved as a list
  tags: z
    .string()
    .max(500)
    .transform(parseTags)
    .refine((tags) => tags.length <= 10, 'Use at most 10 tags')
    .refine(
      (tags) => tags.every((tag) => tag.length <= 40),
      'Keep each tag under 40 characters'
    ),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date')
    .refine((date) => !Number.isNaN(Date.parse(date)), 'Pick a valid date'),
  isPublished: z.boolean(),
});

export const updateBlogPostSchema = insertBlogPostSchema.extend({
  id: z.string().uuid('Invalid post'),
});
