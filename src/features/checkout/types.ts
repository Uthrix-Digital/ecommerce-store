import { z } from 'zod';
import { shippingAddressSchema } from '@/features/checkout/schemas';

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
