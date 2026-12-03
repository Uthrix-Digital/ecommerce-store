import { z } from 'zod';
import {
  checkoutDetailsSchema,
  shippingAddressSchema,
} from '@/features/checkout/schemas';

export const shippingAddressDefaultValues: z.input<
  typeof shippingAddressSchema
> = {
  fullName: '',
  streetAddress: '',
  city: '',
  postalCode: '',
  country: '',
};

export const checkoutDetailsDefaultValues: z.input<
  typeof checkoutDetailsSchema
> = { ...shippingAddressDefaultValues, phone: '' };
