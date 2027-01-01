import { describe, expect, it } from '@jest/globals';
import { viewerIp, withClientIp } from '@/lib/auth/client-ip';

const request = (headers: Record<string, string>) =>
  new Request('https://store.test/api/auth/sign-in/email', {
    method: 'POST',
    headers,
    body: '{"email":"a@b.lk"}',
  });

describe('viewerIp', () => {
  it('drops the port from IPv4 and IPv6 addresses', () => {
    expect(viewerIp('203.0.113.7:51234')).toBe('203.0.113.7');
    expect(viewerIp('[2001:db8::1]:51234')).toBe('2001:db8::1');
    expect(viewerIp('2001:db8::1:51234')).toBe('2001:db8::1');
    expect(viewerIp(null)).toBeNull();
  });
});

describe('withClientIp', () => {
  const forged = {
    'x-forwarded-for': '1.1.1.1, 203.0.113.7, 10.0.0.1',
    'cloudfront-viewer-address': '203.0.113.7:51234',
  };

  it('uses the address from CloudFront on Amplify, and keeps the body', async () => {
    const result = withClientIp(request(forged), true);
    expect(result.headers.get('x-forwarded-for')).toBe('203.0.113.7');
    expect(result.method).toBe('POST');
    expect(await result.text()).toBe('{"email":"a@b.lk"}');
  });

  it('copies the proxied request Next passes to route handlers', async () => {
    const proxied = new Proxy(request(forged), {
      get(target, key) {
        // Node 24 keeps a Request's state in private fields, so copying the
        // proxy fails there. Node 22 uses symbols: fail on those to match.
        if (typeof key === 'symbol') throw new TypeError('private state');
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    const result = withClientIp(proxied, true);
    expect(result.headers.get('x-forwarded-for')).toBe('203.0.113.7');
    expect(await result.text()).toBe('{"email":"a@b.lk"}');
  });

  it('ignores the header elsewhere, where a visitor can send it', () => {
    const original = request(forged);
    expect(withClientIp(original, false)).toBe(original);
  });
});
