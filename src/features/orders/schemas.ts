import { z } from 'zod';
import { PAYMENT_METHODS } from '@/features/checkout/payment-methods';
import { currency } from '@/lib/validation';
import { orderShippingAddressSchema } from '@/features/checkout/schemas';

// Schema for inserting order
export const insertOrderSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  itemsPrice: currency,
  shippingPrice: currency,
  taxPrice: currency,
  totalPrice: currency,
  paymentMethod: z.string().refine((data) => PAYMENT_METHODS.includes(data), {
    message: 'Invalid payment method',
  }),
  shippingAddress: orderShippingAddressSchema,
  // Bank transfer proof (see features/checkout/bank-transfer.ts): the private
  // storage key of the uploaded slip, and whether the customer says they sent
  // the slip on WhatsApp. Cash on delivery orders have neither.
  paymentSlip: z.string().nullable().default(null),
  slipSentOnWhatsApp: z.boolean().default(false),
});

// Schema for inserting an order item
export const insertOrderItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  image: z.string(),
  name: z.string(),
  price: currency,
  qty: z.number(),
});

// Schema for the PayPal paymentResult
export const paymentResultSchema = z.object({
  id: z.string(),
  status: z.string(),
  email_address: z.string(),
  pricePaid: z.string(),
});
