'use server';

import {
  shippingAddressSchema,
  paymentMethodSchema,
} from '@/features/checkout/schemas';
import {
  updateProfileSchema,
  updateUserSchema,
} from '@/features/users/schemas';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { ShippingAddress } from '@/features/checkout/types';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { OPEN_ORDER_STATUSES } from '@/features/orders/status';
import { USER_ROLES } from '@/features/users/constants';

// Update the user's address
export async function updateUserAddress(data: ShippingAddress) {
  const { userId } = await requireUser();

  try {
    const address = shippingAddressSchema.parse(data);

    await prisma.user.update({
      where: { id: userId },
      data: { address },
    });

    revalidatePath('/user/profile');
    return {
      success: true,
      message: 'Shipping address saved',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Update user's payment method
export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>
) {
  const { userId } = await requireUser();

  try {
    const paymentMethod = paymentMethodSchema.parse(data);

    await prisma.user.update({
      where: { id: userId },
      data: { paymentMethod: paymentMethod.type },
    });

    return {
      success: true,
      message: 'User updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Update the user profile
export async function updateProfile(user: z.infer<typeof updateProfileSchema>) {
  const { userId } = await requireUser();

  try {
    const { name } = updateProfileSchema.parse(user);

    await prisma.user.update({
      where: { id: userId },
      data: { name },
    });

    revalidatePath('/user/profile');
    return {
      success: true,
      message: 'Profile updated',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Delete a user
export async function deleteUser(id: string) {
  const { userId } = await requireAdmin();

  try {
    if (id === userId) throw new Error('You cannot delete your own account');

    await prisma.user.delete({ where: { id } });

    revalidatePath('/admin/users');

    return {
      success: true,
      message: 'User deleted successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

// Update a user
export async function updateUser(user: z.infer<typeof updateUserSchema>) {
  const { userId } = await requireAdmin();

  try {
    const { id, name, role } = updateUserSchema.parse(user);

    if (!USER_ROLES.includes(role)) throw new Error('Invalid role');

    // An admin demoting themselves could lock every admin out
    if (id === userId && role !== 'admin') {
      throw new Error('You cannot change your own role');
    }

    await prisma.user.update({
      where: { id },
      data: { name, role },
    });

    revalidatePath('/admin/users');

    return {
      success: true,
      message: 'User updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Delete the signed-in user's own account. They confirm by typing their
// email. Refused while an order is still on its way, because the store needs
// it to deliver and collect the cash. Deleting cascades to the user's
// sessions, sign-in methods, bag, reviews and delivered orders.
export async function deleteMyAccount(
  prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  const { session, userId } = await requireUser();

  try {
    const confirmEmail = String(formData.get('confirmEmail') ?? '').trim();
    if (confirmEmail.toLowerCase() !== session.user.email.toLowerCase()) {
      throw new Error('Type your email address exactly to confirm');
    }

    const openOrders = await prisma.order.count({
      where: { userId, status: { in: OPEN_ORDER_STATUSES } },
    });
    if (openOrders > 0) {
      const plural = openOrders > 1;
      throw new Error(
        `You have ${openOrders} order${plural ? 's' : ''} still in progress. ` +
          `You can delete your account once ${plural ? 'they are' : 'it is'} delivered.`
      );
    }

    // Products whose ratings include this user's reviews
    const reviewed = await prisma.review.findMany({
      where: { userId },
      select: { productId: true },
    });

    // Ends this session and clears the auth cookie
    await auth.api.signOut({ headers: await headers() });

    await prisma.$transaction(async (tx) => {
      await tx.user.delete({ where: { id: userId } });

      for (const { productId } of reviewed) {
        const stats = await tx.review.aggregate({
          where: { productId },
          _avg: { rating: true },
          _count: true,
        });
        await tx.product.update({
          where: { id: productId },
          data: { rating: stats._avg.rating ?? 0, numReviews: stats._count },
        });
      }
    });
  } catch (error) {
    return { success: false, message: formatError(error) };
  }

  // Fresh guest bag for whoever uses this browser next
  (await cookies()).set('sessionCartId', crypto.randomUUID());
  redirect('/');
}
