// Runs `prisma migrate deploy` during a Vercel build, but only for deployments
// that own a database:
//   - Production (main branch)      -> production Neon branch
//   - Preview of `development`      -> development Neon branch
//   - Anything with RUN_MIGRATIONS=true (e.g. when the Neon integration gives
//     every preview deployment its own throwaway branch)
// Preview builds of feature branches share the development database, so they
// skip migrations: unmerged migrations must never reach the shared dev DB.
//
// Usage: node scripts/migrate-on-deploy.mjs [--dry-run]

import { execSync } from 'node:child_process';

const MIGRATING_BRANCHES = ['development'];

export function migrationDecision(env) {
  if (env.RUN_MIGRATIONS === 'false') {
    return { migrate: false, reason: 'RUN_MIGRATIONS=false' };
  }
  if (env.RUN_MIGRATIONS === 'true') {
    return { migrate: true, reason: 'RUN_MIGRATIONS=true' };
  }
  if (!env.VERCEL) {
    return { migrate: false, reason: 'not a Vercel build' };
  }
  if (env.VERCEL_ENV === 'production') {
    return { migrate: true, reason: 'production deployment' };
  }
  const ref = env.VERCEL_GIT_COMMIT_REF;
  if (MIGRATING_BRANCHES.includes(ref)) {
    return { migrate: true, reason: `preview of '${ref}'` };
  }
  return {
    migrate: false,
    reason: `preview of '${ref ?? 'unknown'}' shares the development database`,
  };
}

const { migrate, reason } = migrationDecision(process.env);
const dryRun = process.argv.includes('--dry-run');

if (!migrate) {
  console.log(`[migrate-on-deploy] Skipping migrations: ${reason}.`);
} else if (dryRun) {
  console.log(`[migrate-on-deploy] Would run migrations: ${reason}.`);
} else {
  if (!process.env.DATABASE_URL_UNPOOLED) {
    console.error(
      '[migrate-on-deploy] DATABASE_URL_UNPOOLED is not set for this ' +
        'environment. Migrations need the direct (unpooled) Neon URL.'
    );
    process.exit(1);
  }
  console.log(`[migrate-on-deploy] Running migrations: ${reason}.`);
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
