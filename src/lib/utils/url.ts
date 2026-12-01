import qs from 'query-string';

// Turn an untrusted redirect target (e.g. ?callbackUrl=) into a path on this
// site. Absolute URLs keep only their path, so a redirect can never leave
// the site (no open redirect).
export function safeRedirectPath(
  url: string | null | undefined,
  fallback = '/'
) {
  if (!url) return fallback;

  try {
    const parsed = new URL(url, 'http://localhost');
    const path = parsed.pathname + parsed.search + parsed.hash;

    // '//host' would be read by the browser as another origin
    return path.startsWith('//') ? fallback : path;
  } catch {
    return fallback;
  }
}

// Form the pagination links
export function formUrlQuery({
  params,
  key,
  value,
}: {
  params: string;
  key: string;
  value: string | null;
}) {
  const query = qs.parse(params);

  query[key] = value;

  return qs.stringifyUrl(
    {
      url: window.location.pathname,
      query,
    },
    {
      skipNull: true,
    }
  );
}
