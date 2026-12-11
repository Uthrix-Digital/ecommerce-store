import { z } from 'zod';
import {
  insertBagSchema,
  bagItemSchema,
  bagLineSchema,
} from '@/features/bag/schemas';

export type Bag = z.infer<typeof insertBagSchema>;

export type BagItem = z.infer<typeof bagItemSchema>;

export type BagLine = z.infer<typeof bagLineSchema>;
