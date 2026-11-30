import { describe, expect, it, jest } from '@jest/globals';

// query-string is ESM-only and unused by safeRedirectPath
jest.mock('query-string', () => ({}));

import { safeRedirectPath } from '@/lib/utils/url';

describe('safeRedirectPath', () => {
  it.each([
    [undefined, '/'],
    ['', '/'],
    ['/shipping-address', '/shipping-address'],
    ['/search?q=hat#top', '/search?q=hat#top'],
    // Absolute URLs (NextAuth sends these) keep only their path
    ['http://localhost:3000/place-order', '/place-order'],
    ['https://evil.example/phish', '/phish'],
    // Protocol-relative and backslash tricks stay on this site
    ['//evil.example/phish', '/phish'],
    ['/\\evil.example', '/'],
    ['https://site.example//evil.example', '/'],
  ])('%p -> %p', (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });
});
