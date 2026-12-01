import { z } from 'zod';
import { insertBagSchema, bagItemSchema } from '@/features/bag/schemas';

export type Bag = z.infer<typeof insertBagSchema>;

export type BagItem = z.infer<typeof bagItemSchema>;
