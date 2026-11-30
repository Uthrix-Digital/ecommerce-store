import { createHmac } from 'node:crypto';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// better-auth/crypto is ESM-only; a stand-in scrypt keeps this test about
// which verifier runs, not about scrypt itself.
jest.mock('server-only', () => ({}));
jest.mock('better-auth/crypto', () => ({
  hashPassword: async (password: string) => `salt:${password}`,
  verifyPassword: async ({
    hash,
    password,
  }: {
    hash: string;
    password: string;
  }) => hash === `salt:${password}`,
}));

import {
  hashPassword,
  isLegacyHash,
  verifyPassword,
} from '@/lib/auth/password';

const KEY = 'test-encryption-key';
const legacyHash = (password: string) =>
  createHmac('sha256', KEY).update(password).digest('hex');

beforeEach(() => {
  process.env.ENCRYPTION_KEY = KEY;
});

describe('isLegacyHash', () => {
  it('recognizes the Auth.js hex HMAC format', () => {
    expect(isLegacyHash(legacyHash('123456'))).toBe(true);
  });

  it('does not treat a scrypt hash as legacy', () => {
    expect(isLegacyHash('a1b2c3:d4e5f6')).toBe(false);
  });
});

describe('verifyPassword', () => {
  it('accepts the right password for a legacy hash', async () => {
    await expect(
      verifyPassword({ hash: legacyHash('123456'), password: '123456' })
    ).resolves.toBe(true);
  });

  it('rejects the wrong password for a legacy hash', async () => {
    await expect(
      verifyPassword({ hash: legacyHash('123456'), password: 'wrong' })
    ).resolves.toBe(false);
  });

  it('rejects every legacy hash when ENCRYPTION_KEY is missing', async () => {
    delete process.env.ENCRYPTION_KEY;
    await expect(
      verifyPassword({ hash: legacyHash('123456'), password: '123456' })
    ).resolves.toBe(false);
  });

  it('uses scrypt for new hashes', async () => {
    const hash = await hashPassword('12345678');
    await expect(verifyPassword({ hash, password: '12345678' })).resolves.toBe(
      true
    );
    await expect(verifyPassword({ hash, password: 'nope' })).resolves.toBe(
      false
    );
  });
});
