import { z } from 'zod';
import {
  checkoutDetailsSchema,
  orderShippingAddressSchema,
  shippingAddressSchema,
} from '@/features/checkout/schemas';

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type OrderShippingAddress = z.infer<typeof orderShippingAddressSchema>;
export type CheckoutDetailsInput = z.input<typeof checkoutDetailsSchema>;
