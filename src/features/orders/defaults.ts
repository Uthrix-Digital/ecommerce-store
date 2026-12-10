import { CASH_ON_DELIVERY } from '@/features/checkout/payment-methods';
import type { ManualOrderInput } from '@/features/orders/types';

export const manualOrderItemDefaultValues: ManualOrderInput['items'][number] = {
  productId: '',
  qty: 1,
  price: '',
  size: '',
  color: '',
};

// `orderDate` is filled in with today's date by the form
export const manualOrderDefaultValues: ManualOrderInput = {
  source: 'WHATSAPP',
  orderDate: '',
  customerName: '',
  phone: '',
  streetAddress: '',
  city: '',
  items: [manualOrderItemDefaultValues],
  deliveryCharge: '0',
  deliveryMethod: 'COURIER_COD',
  paymentMethod: CASH_ON_DELIVERY,
  advancePaid: '0',
  markPaid: false,
  markDelivered: false,
  fulfilment: 'NEW',
  notes: '',
  campaignId: '',
};
