import { z } from 'zod';
import { insertReviewSchema } from '@/features/reviews/schemas';

// productId and userId are set when the form opens.
export const reviewFormDefaultValues: z.input<typeof insertReviewSchema> = {
  title: '',
  description: '',
  productId: '',
  userId: '',
  rating: 0,
};
