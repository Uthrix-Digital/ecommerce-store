import { describe, expect, it } from '@jest/globals';
import { updateReviewSchema } from '@/features/reviews/schemas';

const valid = {
  id: '6f1c2d4e-1234-4abc-9def-0123456789ab',
  title: '  Great quality ',
  description: 'Soft and well made.',
  isFeatured: true,
  featuredPosition: '2',
  featuredQuote: '  ',
  displayName: 'Nimal, Colombo',
};

describe('updateReviewSchema', () => {
  it('trims text, coerces position and turns blanks into null', () => {
    expect(updateReviewSchema.parse(valid)).toEqual({
      ...valid,
      title: 'Great quality',
      featuredPosition: 2,
      featuredQuote: null,
    });
  });

  it('rejects a quote too long for the carousel card', () => {
    expect(
      updateReviewSchema.safeParse({ ...valid, featuredQuote: 'x'.repeat(201) })
        .success
    ).toBe(false);
  });

  it('rejects a negative position and a bad id', () => {
    expect(
      updateReviewSchema.safeParse({ ...valid, featuredPosition: -1 }).success
    ).toBe(false);
    expect(updateReviewSchema.safeParse({ ...valid, id: 'x' }).success).toBe(
      false
    );
  });
});
