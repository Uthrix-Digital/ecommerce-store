import { describe, expect, it } from '@jest/globals';
import {
  formatOrderRef,
  orderRef,
  parseOrderSearch,
} from '@/features/orders/reference';

const id = '0b7f8c2e-4a7d-4a39-9d55-3c1f2b3f9a1c';

describe('order reference', () => {
  it('is the last 6 characters of the id, upper case', () => {
    expect(orderRef(id)).toBe('3F9A1C');
    expect(formatOrderRef(id)).toBe('#3F9A1C');
  });

  it.each(['#3F9A1C', '3f9a1c', ' ..3f9a1c ', 'Order #3F9A1C', 'order 3f9a1c'])(
    'reads %p as a reference',
    (text) => {
      expect(parseOrderSearch(text)).toEqual({ ref: '3f9a1c' });
    }
  );

  it('reads a full id', () => {
    expect(parseOrderSearch(id.toUpperCase())).toEqual({ id });
  });

  it.each(['Kasun', '3F9A1', '3F9A1CX', '0771234567', ''])(
    'does not read %p as an order',
    (text) => {
      expect(parseOrderSearch(text)).toBeNull();
    }
  );
});
