import { z } from 'zod';
import {
  insertReviewSchema,
  updateReviewSchema,
} from '@/features/reviews/schemas';

export type Review = z.infer<typeof insertReviewSchema> & {
  id: string;
  createdAt: Date;
  user?: { name: string };
};

// What the admin review form submits
export type UpdateReviewInput = z.input<typeof updateReviewSchema>;

// A card in the home page carousel
export type FeaturedReview = {
  id: string;
  rating: number;
  quote: string;
  name: string;
  avatar: string | null;
};
