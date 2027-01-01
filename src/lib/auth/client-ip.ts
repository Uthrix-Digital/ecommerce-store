// Better Auth limits sign-in attempts per visitor IP, read from
// x-forwarded-for when it holds a single address (what Vercel sends). On AWS
// Amplify that header is a chain that starts with whatever the visitor sent,
// so Better Auth ignores it and every visitor would share one limit.
// CloudFront's own header holds the real address there, and it overwrites any
// value a visitor sends. Other hosts don't, so it is trusted on Amplify only.
const VIEWER_HEADER = 'cloudfront-viewer-address';

// "203.0.113.7:51234", "[2001:db8::1]:51234" or "2001:db8::1:51234" → the IP
export function viewerIp(address: string | null) {
  return (
    address
      ?.trim()
      .replace(/:\d+$/, '')
      .replace(/^\[(.*)\]$/, '$1') || null
  );
}

export function withClientIp(
  request: Request,
  onAmplify = Boolean(process.env.AMPLIFY_DEPLOYMENT_ID)
) {
  const ip = onAmplify && viewerIp(request.headers.get(VIEWER_HEADER));
  if (!ip) return request;

  const headers = new Headers(request.headers);
  headers.set('x-forwarded-for', ip);
  return new Request(request, { headers });
}
