import { z } from 'zod';

// A slide link is a path in this store (/search?category=Toys) or a full
// http(s) URL. Empty means the slide isn't clickable.
const slideLink = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) =>
      value === '' ||
      (value.startsWith('/') && !value.startsWith('//')) ||
      /^https?:\/\/\S+$/i.test(value),
    'Use a store path like /search or a full https:// URL'
  )
  .transform((value) => value || null)
  .nullable();

export const insertHeroSlideSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  image: z.string().min(1, 'Upload a desktop image'),
  mobileImage: z.string().nullable(),
  link: slideLink,
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateHeroSlideSchema = insertHeroSlideSchema.extend({
  id: z.string().uuid('Invalid slide'),
});
