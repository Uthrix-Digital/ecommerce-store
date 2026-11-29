import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

// Redirects to /unauthorized unless the current user is an admin.
// Call it outside any try/catch: redirect() works by throwing.
export async function requireAdmin() {
  const session = await auth();

  if (session?.user?.role !== 'admin') {
    redirect('/unauthorized');
  }

  return session;
}

// Returns the signed-in user's id, or throws if there is none.
export async function requireUser() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) throw new Error('User not found');

  return { session, userId };
}
