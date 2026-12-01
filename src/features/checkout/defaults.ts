import { z } from 'zod';
import { shippingAddressSchema } from '@/features/checkout/schemas';

export const shippingAddressDefaultValues: z.input<
  typeof shippingAddressSchema
> = {
  fullName: '',
  streetAddress: '',
  city: '',
  postalCode: '',
  country: '',
};
