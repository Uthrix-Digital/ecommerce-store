import { z } from 'zod';
import { currency } from '@/lib/validation';

// Bag Schemas
export const bagItemSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
  qty: z.number().int().nonnegative('Quantity must be a positive number'),
  image: z.string().min(1, 'Image is required'),
  price: currency,
  // The options picked on the product page. A bag line is one product in one
  // size and colour; lines saved before options existed have neither.
  size: z.string().trim().max(60).nullish(),
  color: z.string().trim().max(60).nullish(),
});

// What identifies a bag line: the product and the options picked
export const bagLineSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  size: z.string().trim().max(60).nullish(),
  color: z.string().trim().max(60).nullish(),
});

export const insertBagSchema = z.object({
  items: z.array(bagItemSchema),
  itemsPrice: currency,
  totalPrice: currency,
  shippingPrice: currency,
  taxPrice: currency,
  sessionCartId: z.string().min(1, 'Session bag id is required'),
  userId: z.string().optional().nullable(),
});
