import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// Prisma and the receipt email are mocked. The transaction callback runs
// against the same fake client, so the test sees every write it makes.
jest.mock('server-only', () => ({}));

const mockSendReceipt = jest.fn();
jest.mock('@/lib/email', () => ({
  sendPurchaseReceipt: (...args: unknown[]) => mockSendReceipt(...args),
}));

type Item = { productId: string; qty: number };
let order: {
  id: string;
  status: string;
  source: string;
  user: { name: string; email: string } | null;
  orderitems: Item[];
} | null;
let updateCount: number;
const stock: Record<string, number> = {};
const movements: Record<string, unknown>[] = [];
const orderUpdates: Record<string, unknown>[] = [];

const client = {
  order: {
    findUnique: async () => order,
    updateMany: async (args: Record<string, unknown>) => {
      orderUpdates.push(args);
      return { count: updateCount };
    },
  },
  product: {
    update: async ({
      where,
      data,
    }: {
      where: { id: string };
      data: { stock: { increment: number } };
    }) => {
      stock[where.id] += data.stock.increment;
      return {
        id: where.id,
        name: `Product ${where.id}`,
        stock: stock[where.id],
      };
    },
  },
  stockMovement: {
    create: async ({ data }: { data: Record<string, unknown> }) => {
      movements.push(data);
    },
  },
};

jest.mock('@/lib/db/prisma', () => ({
  prisma: {
    ...client,
    $transaction: (fn: (tx: typeof client) => Promise<unknown>) => fn(client),
  },
}));

import { transitionOrderStatus } from '@/features/orders/service';

const items: Item[] = [
  { productId: 'p1', qty: 2 },
  { productId: 'p2', qty: 1 },
];

beforeEach(() => {
  order = {
    id: 'o1',
    status: 'PENDING',
    source: 'WEBSITE',
    user: { name: 'Nimal', email: 'nimal@example.com' },
    orderitems: items,
  };
  updateCount = 1;
  stock.p1 = 10;
  stock.p2 = 3;
  movements.length = 0;
  orderUpdates.length = 0;
  mockSendReceipt.mockReset();
});

const move = (to: 'PAID' | 'DELIVERED' | 'CANCELLED') =>
  transitionOrderStatus({ orderId: 'o1', to, actorId: 'admin-1' });

describe('transitionOrderStatus', () => {
  it('takes stock, records it in the ledger and emails on PAID', async () => {
    await move('PAID');

    expect(stock).toMatchObject({ p1: 8, p2: 2 });
    expect(movements).toEqual([
      expect.objectContaining({
        productId: 'p1',
        delta: -2,
        stockAfter: 8,
        reason: 'ORDER_PAID',
        orderId: 'o1',
        userId: 'admin-1',
      }),
      expect.objectContaining({ productId: 'p2', delta: -1, stockAfter: 2 }),
    ]);
    expect(orderUpdates[0]).toMatchObject({
      where: { id: 'o1', status: 'PENDING' },
      data: { status: 'PAID', paidAt: expect.any(Date) },
    });
    expect(mockSendReceipt).toHaveBeenCalledTimes(1);
  });

  it('does not email orders entered in the admin', async () => {
    order = { ...order!, source: 'WHATSAPP', user: null };
    await move('PAID');

    expect(stock).toMatchObject({ p1: 8, p2: 2 });
    expect(mockSendReceipt).not.toHaveBeenCalled();
  });

  it('backdates the move for an order entered after the fact', async () => {
    const at = new Date('2026-03-06T06:30:00Z');
    await transitionOrderStatus({
      orderId: 'o1',
      to: 'PAID',
      actorId: 'a',
      at,
    });

    expect(orderUpdates[0]).toMatchObject({ data: { paidAt: at } });
  });

  it('puts the stock back when a PAID order is cancelled', async () => {
    order!.status = 'PAID';
    await move('CANCELLED');

    expect(stock).toMatchObject({ p1: 12, p2: 4 });
    expect(movements.map((m) => m.reason)).toEqual([
      'ORDER_CANCELLED',
      'ORDER_CANCELLED',
    ]);
  });

  it('leaves stock alone when a PENDING order is cancelled', async () => {
    await move('CANCELLED');

    expect(stock).toMatchObject({ p1: 10, p2: 3 });
    expect(movements).toHaveLength(0);
  });

  it('marks delivered without touching stock', async () => {
    order!.status = 'PAID';
    await move('DELIVERED');

    expect(movements).toHaveLength(0);
    expect(orderUpdates[0]).toMatchObject({
      data: { status: 'DELIVERED', deliveredAt: expect.any(Date) },
    });
  });

  it('refuses a move the state machine does not allow', async () => {
    await expect(move('DELIVERED')).rejects.toThrow(
      "A pending order can't be marked delivered"
    );
    expect(orderUpdates).toHaveLength(0);
  });

  it('takes no stock when another admin changed the order first', async () => {
    updateCount = 0;
    await expect(move('PAID')).rejects.toThrow('just changed');
    expect(movements).toHaveLength(0);
    expect(mockSendReceipt).not.toHaveBeenCalled();
  });

  it('404s an unknown order', async () => {
    order = null;
    await expect(move('PAID')).rejects.toThrow('Order not found');
  });
});
