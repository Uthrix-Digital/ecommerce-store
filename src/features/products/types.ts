import { z } from 'zod';
import { insertProductSchema } from '@/features/products/schemas';
import type { ProductColor } from '@/features/products/options';

// A product as pages pass it around. `colors` is the raw JSON column on
// listings (read it through productOptions), parsed where a page needs it.
export type Product = Omit<z.infer<typeof insertProductSchema>, 'colors'> & {
  colors: unknown;
  id: string;
  rating: string;
  numReviews: number;
  createdAt: Date;
};

// A product with its colours parsed (admin form, product page)
export type ProductWithColors = Product & { colors: ProductColor[] };
