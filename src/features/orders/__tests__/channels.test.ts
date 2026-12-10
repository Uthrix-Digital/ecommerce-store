import { describe, expect, it } from '@jest/globals';
import {
  balanceDue,
  isOrderSource,
  MANUAL_ORDER_SOURCES,
  paymentState,
  PaymentState,
} from '@/features/orders/channels';
import type { OrderStatus } from '@/features/orders/status';

describe('order channels', () => {
  it('excludes the website from sources an admin can enter', () => {
    expect(MANUAL_ORDER_SOURCES).not.toContain('WEBSITE');
    expect(isOrderSource('WHATSAPP')).toBe(true);
    expect(isOrderSource('TIKTOK')).toBe(false);
  });

  it.each([
    ['PENDING', '0', 'UNPAID'],
    ['PENDING', '1000', 'PART_PAID'],
    ['PAID', '0', 'PAID'],
    ['DELIVERED', '1000', 'PAID'],
  ] as const satisfies readonly [OrderStatus, string, PaymentState][])(
    'a %s order with %s advance is %s',
    (status, advance, state) => {
      expect(
        paymentState({ status, totalPrice: '3400', advancePaid: advance })
      ).toBe(state);
    }
  );

  it('owes the total less the advance only while pending', () => {
    const order = { totalPrice: '3400.00', advancePaid: '1500.00' };
    expect(balanceDue({ ...order, status: 'PENDING' })).toBe(1900);
    expect(balanceDue({ ...order, status: 'PAID' })).toBe(0);
    expect(balanceDue({ ...order, status: 'CANCELLED' })).toBe(0);
    expect(
      balanceDue({ status: 'PENDING', totalPrice: '100', advancePaid: '150' })
    ).toBe(0);
  });
});

import { manualOrderTotals } from '@/features/orders/totals';

describe('manualOrderTotals', () => {
  it('adds lines and the delivery charge', () => {
    expect(
      manualOrderTotals(
        [
          { qty: 2, price: '1500.50' },
          { qty: '1', price: 3000 },
        ],
        '400'
      )
    ).toEqual({
      itemsPrice: 6001,
      shippingPrice: 400,
      taxPrice: 0,
      totalPrice: 6401,
    });
  });

  it('treats blank form fields as zero', () => {
    expect(manualOrderTotals([{ qty: '', price: '' }], '').totalPrice).toBe(0);
  });
});

import { orderCustomerName } from '@/features/orders/channels';

describe('orderCustomerName', () => {
  it('prefers the account, then the name on the order', () => {
    const shippingAddress = { fullName: 'Nimal Perera' };
    expect(
      orderCustomerName({ user: { name: 'Nimal' }, shippingAddress })
    ).toBe('Nimal');
    expect(orderCustomerName({ user: null, shippingAddress })).toBe(
      'Nimal Perera'
    );
    expect(orderCustomerName({ user: null, shippingAddress: null })).toBe(
      'Unknown customer'
    );
  });
});
