import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  hashPassword as scryptHash,
  verifyPassword as scryptVerify,
} from 'better-auth/crypto';

// New passwords are hashed with Better Auth's scrypt ("salt:key"). Accounts
// created under Auth.js still hold the old format: a hex HMAC-SHA256 of the
// password keyed with ENCRYPTION_KEY. Those keep working, and the sign-in hook
// re-hashes them with scrypt (see hooks.ts).

const LEGACY_HASH = /^[0-9a-f]{64}$/;

export function isLegacyHash(hash: string) {
  return LEGACY_HASH.test(hash);
}

function verifyLegacy(password: string, hash: string) {
  const key = process.env.ENCRYPTION_KEY;
  // Without the key no legacy hash can match; never HMAC with an empty key
  if (!key) return false;

  const computed = createHmac('sha256', key).update(password).digest();
  const stored = Buffer.from(hash, 'hex');

  return stored.length === computed.length && timingSafeEqual(stored, computed);
}

export async function hashPassword(password: string) {
  return scryptHash(password);
}

export async function verifyPassword({
  hash,
  password,
}: {
  hash: string;
  password: string;
}) {
  if (isLegacyHash(hash)) return verifyLegacy(password, hash);
  return scryptVerify({ hash, password });
}
