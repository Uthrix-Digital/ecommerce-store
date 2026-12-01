import { z } from 'zod';
import { insertHeroSlideSchema } from '@/features/banners/schemas';

export type HeroSlideInput = z.input<typeof insertHeroSlideSchema>;

export type HeroSlide = z.infer<typeof insertHeroSlideSchema> & {
  id: string;
  createdAt: Date;
};
