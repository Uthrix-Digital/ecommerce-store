import type { OrderStatus } from '@prisma/client';

export type { OrderStatus };

// Order state machine (cash on delivery or bank transfer):
//   PENDING -> PAID       an admin records the payment (cash collected, or a
//                         bank transfer checked against its slip); stock is
//                         taken
//   PAID    -> DELIVERED
//   PENDING -> CANCELLED
//   PAID    -> CANCELLED  stock is put back
// DELIVERED and CANCELLED are final.
export const ORDER_STATUSES = [
  'PENDING',
  'PAID',
  'DELIVERED',
  'CANCELLED',
] as const satisfies readonly OrderStatus[];

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus) {
  return ORDER_TRANSITIONS[from].includes(to);
}

// Orders still on their way: not yet delivered and not cancelled
export const OPEN_ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PAID'];

// Orders whose payment has been received
export const PAID_ORDER_STATUSES: OrderStatus[] = ['PAID', 'DELIVERED'];

export function isPaidStatus(status: OrderStatus) {
  return PAID_ORDER_STATUSES.includes(status);
}

export function isDeliveredStatus(status: OrderStatus) {
  return status === 'DELIVERED';
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  PAID: 'Paid',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

// Button text for moving an order into a status
export const ORDER_ACTION_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Mark as pending',
  PAID: 'Mark as paid',
  DELIVERED: 'Mark as delivered',
  CANCELLED: 'Cancel order',
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus);
}
