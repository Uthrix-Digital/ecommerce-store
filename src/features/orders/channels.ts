import type {
  DeliveryMethod,
  FulfilmentStage,
  OrderSource,
} from '@prisma/client';
import { round2 } from '@/lib/utils/format';
import { isPaidStatus, OrderStatus } from '@/features/orders/status';

export type { DeliveryMethod, FulfilmentStage, OrderSource };

// Where a customer ordered. WEBSITE orders come from checkout; the rest are
// entered by an admin (/admin/orders/create).
export const ORDER_SOURCES = [
  'WEBSITE',
  'WHATSAPP',
  'INSTAGRAM',
  'MESSENGER',
  'FACEBOOK',
  'WALK_IN',
  'OTHER',
] as const satisfies readonly OrderSource[];

// The sources an admin can enter an order for: all but the website
export const MANUAL_ORDER_SOURCES = [
  'WHATSAPP',
  'INSTAGRAM',
  'MESSENGER',
  'FACEBOOK',
  'WALK_IN',
  'OTHER',
] as const satisfies readonly Exclude<OrderSource, 'WEBSITE'>[];

export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  WEBSITE: 'Website',
  WHATSAPP: 'WhatsApp',
  INSTAGRAM: 'Instagram',
  MESSENGER: 'Messenger',
  FACEBOOK: 'Facebook',
  WALK_IN: 'Walk-in / referral',
  OTHER: 'Other',
};

export const DELIVERY_METHODS = [
  'COURIER_COD',
  'COURIER',
  'OWN_DELIVERY',
  'PICKUP',
] as const satisfies readonly DeliveryMethod[];

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  COURIER_COD: 'Courier, cash on delivery',
  COURIER: 'Courier, prepaid',
  OWN_DELIVERY: 'Delivered by us',
  PICKUP: 'Customer pick-up',
};

// Progress while an order is open. Delivered and cancelled are order
// statuses, not stages.
export const FULFILMENT_STAGES = [
  'NEW',
  'IN_PRODUCTION',
  'READY',
  'SHIPPED',
  'AWAITING_PICKUP',
  'FAILED_DELIVERY',
] as const satisfies readonly FulfilmentStage[];

export const FULFILMENT_STAGE_LABELS: Record<FulfilmentStage, string> = {
  NEW: 'New',
  IN_PRODUCTION: 'Making',
  READY: 'Ready to send',
  SHIPPED: 'With courier',
  AWAITING_PICKUP: 'Awaiting pick-up',
  FAILED_DELIVERY: 'Delivery failed',
};

export function isOrderSource(value: unknown): value is OrderSource {
  return ORDER_SOURCES.includes(value as OrderSource);
}

export function isFulfilmentStage(value: unknown): value is FulfilmentStage {
  return FULFILMENT_STAGES.includes(value as FulfilmentStage);
}

// How much of an order is paid: PAID and DELIVERED orders in full, otherwise
// whatever advance was recorded
export type PaymentState = 'PAID' | 'PART_PAID' | 'UNPAID';

export const PAYMENT_STATE_LABELS: Record<PaymentState, string> = {
  PAID: 'Paid',
  PART_PAID: 'Advance paid',
  UNPAID: 'Not paid',
};

type Payable = {
  status: OrderStatus;
  totalPrice: string;
  advancePaid: string;
};

export function paymentState(order: Payable): PaymentState {
  if (isPaidStatus(order.status)) return 'PAID';
  return Number(order.advancePaid) > 0 ? 'PART_PAID' : 'UNPAID';
}

// What the customer still owes. Nothing on paid or cancelled orders.
export function balanceDue(order: Payable) {
  if (order.status !== 'PENDING') return 0;
  return Math.max(
    0,
    round2(Number(order.totalPrice) - Number(order.advancePaid))
  );
}

// Who an order is for: the account's name, or for an entered order with no
// account, the name on the order
export function orderCustomerName(order: {
  user: { name: string } | null;
  shippingAddress: unknown;
}) {
  if (order.user?.name) return order.user.name;
  const address = order.shippingAddress as { fullName?: unknown } | null;
  return typeof address?.fullName === 'string' && address.fullName
    ? address.fullName
    : 'Unknown customer';
}
