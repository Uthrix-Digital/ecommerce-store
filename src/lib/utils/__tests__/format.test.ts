import { describe, expect, it } from '@jest/globals';
import { formatCurrency } from '@/lib/utils/format';

// Intl separates the symbol from the number with a no-break space.
const plain = (s: string) => s.replace(/ /g, ' ');

describe('formatCurrency', () => {
  it.each([
    [1250, 'Rs 1,250.00'],
    ['18000', 'Rs 18,000.00'],
    ['19.9', 'Rs 19.90'],
    [0, 'Rs 0.00'],
  ])('formats %p as %p', (amount, expected) => {
    expect(plain(formatCurrency(amount))).toBe(expected);
  });

  it('drops cents for marketing copy', () => {
    expect(plain(formatCurrency(15000, { cents: false }))).toBe('Rs 15,000');
  });

  it.each([null, 'abc'])('shows a dash for %p', (amount) => {
    expect(formatCurrency(amount)).toBe('—');
  });
});
