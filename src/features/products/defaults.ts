import { z } from 'zod';
import { insertProductSchema } from '@/features/products/schemas';

export const productDefaultValues: z.input<typeof insertProductSchema> = {
  name: '',
  slug: '',
  category: '',
  images: [],
  brand: '',
  description: '',
  price: '0',
  stock: 0,
  isFeatured: false,
  banner: null,
};
