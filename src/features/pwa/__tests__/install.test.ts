import { describe, expect, it } from '@jest/globals';
import {
  DISMISS_DAYS,
  detectPlatform,
  isPathAllowed,
  shouldOfferInstall,
} from '@/features/pwa/install';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 2);

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

describe('detectPlatform', () => {
  it('uses the browser prompt whenever one was captured', () => {
    expect(detectPlatform({ userAgent: ANDROID, hasInstallPrompt: true })).toBe(
      'prompt'
    );
  });

  it('falls back to instructions on iOS', () => {
    expect(detectPlatform({ userAgent: IPHONE, hasInstallPrompt: false })).toBe(
      'ios'
    );
  });

  it('offers nothing where the browser has no prompt', () => {
    expect(
      detectPlatform({ userAgent: ANDROID, hasInstallPrompt: false })
    ).toBe('unsupported');
  });
});

describe('isPathAllowed', () => {
  it.each([
    ['/', true],
    ['/search', true],
    ['/blog', true],
    ['/product/felt-pillow', false],
    ['/bag', false],
  ])('%s → %s', (path, allowed) => {
    expect(isPathAllowed(path)).toBe(allowed);
  });
});

describe('shouldOfferInstall', () => {
  const base = { visits: 1, engaged: false, dismissedAt: null, now };

  it('waits on a first visit', () => {
    expect(shouldOfferInstall(base)).toBe(false);
  });

  it('offers on the second visit', () => {
    expect(shouldOfferInstall({ ...base, visits: 2 })).toBe(true);
  });

  it('offers after a first add-to-bag', () => {
    expect(shouldOfferInstall({ ...base, engaged: true })).toBe(true);
  });

  it('stays quiet after a recent dismissal', () => {
    expect(
      shouldOfferInstall({ ...base, visits: 5, dismissedAt: now - 2 * DAY })
    ).toBe(false);
  });

  it('offers again once the dismissal has expired', () => {
    expect(
      shouldOfferInstall({
        ...base,
        visits: 5,
        dismissedAt: now - (DISMISS_DAYS + 1) * DAY,
      })
    ).toBe(true);
  });
});
