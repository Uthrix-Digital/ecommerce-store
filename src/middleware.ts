import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth/config';

// Edge-safe auth check: protected paths + guest cart cookie (see config.ts)
const { auth } = NextAuth(authConfig);

export default auth;
