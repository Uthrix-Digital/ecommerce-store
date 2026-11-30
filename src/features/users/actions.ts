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
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { USER_ROLES } from '@/config';

// Update the user's address
export async function updateUserAddress(data: ShippingAddress) {
  const { userId } = await requireUser();

  try {
    const address = shippingAddressSchema.parse(data);

    await prisma.user.update({
      where: { id: userId },
      data: { address },
    });

    return {
      success: true,
      message: 'User updated successfully',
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

    return {
      success: true,
      message: 'User updated successfully',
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
