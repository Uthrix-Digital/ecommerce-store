import { describe, expect, it, jest } from '@jest/globals';

// query-string (via the lib/utils barrel) is ESM-only and unused here
jest.mock('query-string', () => ({}));

import {
  calcPrice,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '@/features/cart/pricing';
import { CartItem } from '@/features/cart/types';

const item = (price: string, qty: number): CartItem => ({
  productId: 'p1',
  name: 'Toy',
  slug: 'toy',
  image: '/toy.jpg',
  price,
  qty,
});

describe('calcPrice', () => {
  it('charges the flat fee up to the free-shipping threshold', () => {
    const cart = calcPrice([item(String(FREE_SHIPPING_THRESHOLD), 1)]);
    expect(cart.shippingPrice).toBe(SHIPPING_FEE.toFixed(2));
  });

  it('ships free above the threshold and adds 15% tax', () => {
    expect(calcPrice([item('8000.00', 2)])).toEqual({
      itemsPrice: '16000.00',
      shippingPrice: '0.00',
      taxPrice: '2400.00',
      totalPrice: '18400.00',
    });
  });
});
