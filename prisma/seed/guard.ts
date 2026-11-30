// The seed script deletes every product, user, account and session before
// reseeding. It must never run against the production database.

const PRODUCTION_NEON_BRANCHES = ['production', 'main'];

type Env = Record<string, string | undefined>;

export function getSeedBlockReason(env: Env): string | null {
  if (env.VERCEL_ENV === 'production') {
    return 'VERCEL_ENV is "production"';
  }
  if (env.NEON_BRANCH && PRODUCTION_NEON_BRANCHES.includes(env.NEON_BRANCH)) {
    return `NEON_BRANCH is "${env.NEON_BRANCH}"`;
  }
  const prodHost = env.PRODUCTION_DB_HOST;
  if (prodHost && env.DATABASE_URL?.includes(prodHost)) {
    return 'DATABASE_URL points at PRODUCTION_DB_HOST';
  }
  return null;
}

export function describeTarget(env: Env): string {
  let host = 'unknown host';
  try {
    host = new URL(env.DATABASE_URL ?? '').host || host;
  } catch {
    // leave as unknown
  }
  return `${host} (Neon branch: ${env.NEON_BRANCH ?? 'unknown'})`;
}
