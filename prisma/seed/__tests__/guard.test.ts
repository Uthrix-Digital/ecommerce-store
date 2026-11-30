import { describeTarget, getSeedBlockReason } from '../guard';

describe('getSeedBlockReason', () => {
  it('blocks production Vercel builds', () => {
    expect(getSeedBlockReason({ VERCEL_ENV: 'production' })).toMatch(
      /VERCEL_ENV/
    );
  });

  it.each(['production', 'main'])('blocks the %s Neon branch', (branch) => {
    expect(getSeedBlockReason({ NEON_BRANCH: branch })).toMatch(/NEON_BRANCH/);
  });

  it('blocks a DATABASE_URL on the production host', () => {
    expect(
      getSeedBlockReason({
        PRODUCTION_DB_HOST: 'ep-prod-123',
        DATABASE_URL: 'postgresql://u:p@ep-prod-123.neon.tech/db',
      })
    ).toMatch(/PRODUCTION_DB_HOST/);
  });

  it('allows the development branch', () => {
    expect(
      getSeedBlockReason({
        VERCEL_ENV: 'preview',
        NEON_BRANCH: 'development',
        PRODUCTION_DB_HOST: 'ep-prod-123',
        DATABASE_URL: 'postgresql://u:p@ep-dev-456.neon.tech/db',
      })
    ).toBeNull();
  });
});

describe('describeTarget', () => {
  it('shows host and branch without credentials', () => {
    const target = describeTarget({
      DATABASE_URL: 'postgresql://user:secret@ep-dev-456.neon.tech/db',
      NEON_BRANCH: 'development',
    });
    expect(target).toBe('ep-dev-456.neon.tech (Neon branch: development)');
    expect(target).not.toContain('secret');
  });
});
