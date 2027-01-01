import { beforeEach, describe, expect, it, jest } from '@jest/globals';

const mockCookie = jest.fn<() => { value: string } | undefined>();
const mockSession = jest.fn<() => Promise<unknown>>();
const mockFindFirst = jest.fn<(args: unknown) => Promise<unknown>>();

jest.mock('server-only', () => ({}));
jest.mock('next/headers', () => ({
  cookies: async () => ({ get: () => mockCookie() }),
}));
jest.mock('next-intl/server', () => ({ getLocale: async () => 'en' }));
jest.mock('@/features/products/localize', () => ({
  localizeProduct: jest.fn(),
}));
jest.mock('@/features/bag/pricing', () => ({ calcPrice: () => ({}) }));
jest.mock('@/lib/utils', () => ({ convertToPlainObject: (x: unknown) => x }));
jest.mock('@/lib/auth/guards', () => ({ getSession: () => mockSession() }));
jest.mock('@/lib/db/prisma', () => ({
  prisma: { cart: { findFirst: (args: unknown) => mockFindFirst(args) } },
}));

import { getMyBag } from '@/features/bag/queries';

describe('getMyBag', () => {
  beforeEach(() => {
    mockCookie.mockReturnValue(undefined);
    mockSession.mockResolvedValue(null);
    mockFindFirst.mockResolvedValue({ id: 'bag-1', items: [] });
  });

  it('is empty on a first visit, without reading any bag', async () => {
    expect(await getMyBag()).toBeUndefined();
    expect(mockFindFirst).not.toHaveBeenCalled();
  });

  it('finds a guest bag by the cookie', async () => {
    mockCookie.mockReturnValue({ value: 'guest-1' });
    expect(await getMyBag()).toMatchObject({ id: 'bag-1' });
    expect(mockFindFirst).toHaveBeenCalledWith({
      where: { sessionCartId: 'guest-1' },
    });
  });

  it("finds a signed-in user's bag even without the cookie", async () => {
    mockSession.mockResolvedValue({ user: { id: 'user-1' } });
    expect(await getMyBag()).toMatchObject({ id: 'bag-1' });
    expect(mockFindFirst).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  });
});
