import 'server-only';

import { cache } from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db/prisma';

// Data access layer for authorization. The proxy only does a quick
// cookie-present check; these guards are the real security boundary. Every
// server action and every page that reads user data calls one of them first.
//
// They stop execution by calling redirect()/notFound(), which work by
// throwing, so call them OUTSIDE any try/catch (formatError would otherwise
// swallow the redirect).

// The current session (or null), read from the database once per request
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);

// Returns the signed-in user's id. Redirects to /sign-in when there is none,
// so callers never pass an undefined id into a Prisma `where`.
export async function requireUser() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!session || !userId) redirect('/sign-in');

  return { session, userId };
}

// Redirects to /sign-in when signed out, and to /unauthorized unless the
// current user is an admin.
export async function requireAdmin() {
  const { session, userId } = await requireUser();

  if (session.user.role !== 'admin') redirect('/unauthorized');

  return { session, userId };
}

// Allows the order's owner and admins. 404s for an unknown order id.
export async function requireOrderAccess(orderId: string) {
  const { session, userId } = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { userId: true },
  });

  if (!order) notFound();

  const isAdmin = session.user.role === 'admin';

  if (order.userId !== userId && !isAdmin) redirect('/unauthorized');

  return { session, userId, isAdmin };
}
