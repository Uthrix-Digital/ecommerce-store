import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from '@jest/globals';

const script = path.join(__dirname, '..', 'migrate-on-deploy.mjs');

function run(env: Record<string, string>) {
  return execFileSync(process.execPath, [script, '--dry-run'], {
    // Only PATH is inherited, so no real VERCEL_* values leak into the test.
    env: { NODE_ENV: 'test', PATH: process.env.PATH ?? '', ...env },
    encoding: 'utf8',
  });
}

describe('migrate-on-deploy', () => {
  it('migrates production deployments', () => {
    expect(run({ VERCEL: '1', VERCEL_ENV: 'production' })).toMatch(
      /Would run migrations: production/
    );
  });

  it('migrates previews of the development branch', () => {
    expect(
      run({
        VERCEL: '1',
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'development',
      })
    ).toMatch(/Would run migrations: preview of 'development'/);
  });

  it('skips previews of feature branches', () => {
    expect(
      run({
        VERCEL: '1',
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'feature/wishlist',
      })
    ).toMatch(/Skipping migrations/);
  });

  it('skips outside Vercel', () => {
    expect(run({})).toMatch(/Skipping migrations: not a Vercel build/);
  });

  it('honours RUN_MIGRATIONS overrides', () => {
    expect(
      run({
        VERCEL: '1',
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'feature/x',
        RUN_MIGRATIONS: 'true',
      })
    ).toMatch(/Would run migrations/);
    expect(
      run({ VERCEL: '1', VERCEL_ENV: 'production', RUN_MIGRATIONS: 'false' })
    ).toMatch(/Skipping migrations/);
  });
});
