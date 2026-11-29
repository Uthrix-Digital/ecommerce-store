import { z } from 'zod';
import { insertReviewSchema } from '@/features/reviews/schemas';

export type Review = z.infer<typeof insertReviewSchema> & {
  id: string;
  createdAt: Date;
  user?: { name: string };
};
