import { describe, expect, it } from '@jest/globals';
import {
  featuredReviewContent,
  nameInitial,
  publicReviewerName,
  safeAvatar,
} from '@/features/reviews/display';

describe('publicReviewerName', () => {
  it('shows the first name and last initial', () => {
    expect(publicReviewerName('Jessica Perera')).toBe('Jessica P.');
    expect(publicReviewerName('  john  de  silva ')).toBe('john S.');
  });

  it('shows a single name as is', () => {
    expect(publicReviewerName('Andrea')).toBe('Andrea');
  });

  it('falls back when there is no real name', () => {
    expect(publicReviewerName('')).toBe('Happy parent');
    expect(publicReviewerName(null)).toBe('Happy parent');
    expect(publicReviewerName('NO_NAME')).toBe('Happy parent');
  });
});

describe('featuredReviewContent', () => {
  const review = {
    description: ' Lovely soft fabric, my son wears it every day. ',
    featuredQuote: null,
    displayName: null,
    user: { name: 'Nimal Fernando' },
  };

  it("uses the customer's words and short name by default", () => {
    expect(featuredReviewContent(review)).toEqual({
      quote: 'Lovely soft fabric, my son wears it every day.',
      name: 'Nimal F.',
    });
  });

  it("uses the admin's quote and name when set", () => {
    expect(
      featuredReviewContent({
        ...review,
        featuredQuote: 'Lovely soft fabric!',
        displayName: 'Nimal, Colombo',
      })
    ).toEqual({ quote: 'Lovely soft fabric!', name: 'Nimal, Colombo' });
  });

  it('ignores blank overrides', () => {
    expect(
      featuredReviewContent({ ...review, featuredQuote: ' ', displayName: '' })
        .name
    ).toBe('Nimal F.');
  });
});

describe('safeAvatar', () => {
  it('keeps local and Google sign-in photos', () => {
    expect(safeAvatar('/images/a.png')).toBe('/images/a.png');
    expect(safeAvatar('https://lh3.googleusercontent.com/a/x')).toBe(
      'https://lh3.googleusercontent.com/a/x'
    );
  });

  it('drops hosts next/image is not configured for', () => {
    expect(safeAvatar('https://example.com/a.png')).toBeNull();
    expect(safeAvatar('//evil.test/a.png')).toBeNull();
    expect(safeAvatar(null)).toBeNull();
  });
});

describe('nameInitial', () => {
  it('returns an upper-case initial', () => {
    expect(nameInitial('andrea')).toBe('A');
    expect(nameInitial(' ')).toBe('?');
  });
});
