import { isTrackedPath, parseConsent } from '@/features/analytics/constants';
import { toMetaDescription } from '@/lib/metadata';

describe('isTrackedPath', () => {
  it('tracks storefront, checkout and account pages', () => {
    expect(isTrackedPath('/')).toBe(true);
    expect(isTrackedPath('/product/teddy')).toBe(true);
    expect(isTrackedPath('/order/abc')).toBe(true);
    expect(isTrackedPath('/administrator-tips')).toBe(true);
  });

  it('never tracks the admin or the offline page', () => {
    expect(isTrackedPath('/admin')).toBe(false);
    expect(isTrackedPath('/admin/orders/1')).toBe(false);
    expect(isTrackedPath('/offline')).toBe(false);
  });
});

describe('parseConsent', () => {
  it('reads the answer among other cookies', () => {
    expect(parseConsent('sessionCartId=x; cookie_consent=granted')).toBe(
      'granted'
    );
    expect(parseConsent('cookie_consent=denied; a=b')).toBe('denied');
  });

  it('is null when unanswered or the value is unknown', () => {
    expect(parseConsent('')).toBeNull();
    expect(parseConsent('cookie_consent=maybe')).toBeNull();
    expect(parseConsent('xcookie_consent=granted')).toBeNull();
  });
});

describe('toMetaDescription', () => {
  it('keeps short text and collapses whitespace', () => {
    expect(toMetaDescription('  Soft\n\nteddy  bear ')).toBe('Soft teddy bear');
  });

  it('cuts long text on a word, within the limit', () => {
    const text = 'word '.repeat(60);
    const out = toMetaDescription(text, 40);
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith('word…')).toBe(true);
  });
});
