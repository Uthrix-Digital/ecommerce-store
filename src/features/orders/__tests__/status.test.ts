import { describe, expect, it } from '@jest/globals';
import {
  canTransition,
  isOrderStatus,
  ORDER_STATUSES,
  OrderStatus,
} from '@/features/orders/status';

describe('canTransition', () => {
  it.each([
    ['PENDING', 'PAID'],
    ['PENDING', 'CANCELLED'],
    ['PAID', 'DELIVERED'],
    ['PAID', 'CANCELLED'],
  ] satisfies [OrderStatus, OrderStatus][])('allows %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  it.each([
    ['PENDING', 'DELIVERED'],
    ['PAID', 'PENDING'],
    ['DELIVERED', 'CANCELLED'],
    ['CANCELLED', 'PAID'],
  ] satisfies [OrderStatus, OrderStatus][])('refuses %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(false);
  });

  it('treats delivered and cancelled as final', () => {
    for (const to of ORDER_STATUSES) {
      expect(canTransition('DELIVERED', to)).toBe(false);
      expect(canTransition('CANCELLED', to)).toBe(false);
    }
  });
});

describe('isOrderStatus', () => {
  it('accepts the enum values only', () => {
    expect(isOrderStatus('PAID')).toBe(true);
    expect(isOrderStatus('paid')).toBe(false);
    expect(isOrderStatus(undefined)).toBe(false);
  });
});
