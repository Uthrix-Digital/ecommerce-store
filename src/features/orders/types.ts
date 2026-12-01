import { z } from 'zod';
import {
  insertOrderItemSchema,
  insertOrderSchema,
} from '@/features/orders/schemas';
import type { OrderStatus } from '@/features/orders/status';

export type OrderItem = z.infer<typeof insertOrderItemSchema>;

export type Order = z.infer<typeof insertOrderSchema> & {
  id: string;
  createdAt: Date;
  status: OrderStatus;
  cancelledAt: Date | null;
  paidAt: Date | null;
  deliveredAt: Date | null;
  orderitems: OrderItem[];
  user: { name: string; email: string };
};
