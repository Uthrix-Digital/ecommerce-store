import { FilesError } from 'files-sdk';
import { getSession } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';
import { files } from '@/lib/storage';
import {
  isPaymentSlipKey,
  paymentSlipContentType,
} from '@/features/orders/payment-slips';

// The bank transfer slip of one order. Slips hold customers' bank details,
// so only the order's owner and admins get it, and nothing may cache it.
// Unknown orders and orders the caller can't see are both a 404, so order ids
// can't be probed.
const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: { 'Cache-Control': 'private, no-store' },
  });

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await getSession();
  if (!session?.user) {
    return new Response('Sign in to see this file', {
      status: 401,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }

  // Order ids are UUIDs; anything else would make Postgres throw
  if (!/^[0-9a-f-]{36}$/i.test(id)) return notFound();

  const order = await prisma.order.findUnique({
    where: { id },
    select: { userId: true, paymentSlip: true },
  });

  const allowed =
    order &&
    (order.userId === session.user.id || session.user.role === 'admin');
  const key = order?.paymentSlip;
  if (!allowed || !key || !isPaymentSlipKey(key)) return notFound();

  try {
    const file = await files.download(key);
    const extension = key.slice(key.lastIndexOf('.') + 1);

    return new Response(file.stream(), {
      headers: {
        // From our own allow-list, never from the upload
        'Content-Type': paymentSlipContentType(key)!,
        'Content-Length': String(file.size),
        'Content-Disposition': `inline; filename="payment-slip-${id.slice(0, 8)}.${extension}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (error) {
    if (error instanceof FilesError && error.code === 'NotFound') {
      return notFound();
    }
    console.error(`Failed to read payment slip ${key}`, error);
    return new Response('Storage error', {
      status: 502,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
