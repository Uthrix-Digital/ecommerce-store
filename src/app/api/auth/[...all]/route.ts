import { toNextJsHandler } from 'better-auth/next-js';
import { auth } from '@/lib/auth';
import { withClientIp } from '@/lib/auth/client-ip';

// Better Auth's endpoints: sign-in/up, sign-out, email verification,
// password reset and the Google OAuth callback
export const { GET, POST } = toNextJsHandler((request: Request) =>
  auth.handler(withClientIp(request))
);
