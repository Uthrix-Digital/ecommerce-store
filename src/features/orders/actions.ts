'use server';

import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { formatError } from '@/lib/utils';
import { getMyBag } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { insertOrderSchema } from '@/features/orders/schemas';
import { prisma } from '@/lib/db/prisma';
import { BagItem } from '@/features/bag/types';
import { PAYMENT_METHODS } from '@/features/checkout/payment-methods';
import { revalidatePath } from 'next/cache';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { updateOrderToPaid } from '@/features/orders/service';

// Refresh both views of an order: the admin's and the customer's
function revalidateOrderPages(orderId: string) {
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath('/admin/overview');
  revalidatePath(`/order/${orderId}`);
  revalidatePath('/user/profile');
}

// Create order and create the order items
export async function createOrder() {
  const { userId } = await requireUser();

  try {
    const bag = await getMyBag();
    const user = await getUserById(userId);

    if (!bag || bag.items.length === 0) {
      return {
        success: false,
        message: 'Your bag is empty',
        redirectTo: '/bag',
      };
    }

    if (!user.address) {
      return {
        success: false,
        message: 'No shipping address',
        redirectTo: '/shipping-address',
      };
    }

    // A saved method the store no longer offers (e.g. PayPal) must be re-picked
    if (!user.paymentMethod || !PAYMENT_METHODS.includes(user.paymentMethod)) {
      return {
        success: false,
        message: 'No payment method',
        redirectTo: '/payment-method',
      };
    }

    // Create order object
    const order = insertOrderSchema.parse({
      userId: user.id,
      shippingAddress: user.address,
      paymentMethod: user.paymentMethod,
      itemsPrice: bag.itemsPrice,
      shippingPrice: bag.shippingPrice,
      taxPrice: bag.taxPrice,
      totalPrice: bag.totalPrice,
    });

    // Create a transaction to create order and order items in database
    const insertedOrderId = await prisma.$transaction(async (tx) => {
      // Create order
      const insertedOrder = await tx.order.create({ data: order });
      // Create order items from the bag items
      for (const item of bag.items as BagItem[]) {
        await tx.orderItem.create({
          data: {
            ...item,
            price: item.price,
            orderId: insertedOrder.id,
          },
        });
      }
      // Clear bag
      await tx.cart.update({
        where: { id: bag.id },
        data: {
          items: [],
          totalPrice: 0,
          taxPrice: 0,
          shippingPrice: 0,
          itemsPrice: 0,
        },
      });

      return insertedOrder.id;
    });

    if (!insertedOrderId) throw new Error('Order not created');

    return {
      success: true,
      message: 'Order created',
      redirectTo: `/order/${insertedOrderId}`,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { success: false, message: formatError(error) };
  }
}

// Delete an order
export async function deleteOrder(id: string) {
  await requireAdmin();

  try {
    await prisma.order.delete({ where: { id } });

    revalidatePath('/admin/orders');
    revalidatePath('/admin/overview');

    return {
      success: true,
      message: 'Order deleted successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Record the cash collected on delivery: marks the order paid
export async function markOrderAsPaid(orderId: string) {
  await requireAdmin();

  try {
    await updateOrderToPaid({ orderId });

    revalidateOrderPages(orderId);

    return { success: true, message: 'Order marked as paid' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Mark a paid order as delivered
export async function deliverOrder(orderId: string) {
  await requireAdmin();

  try {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
      },
    });

    if (!order) throw new Error('Order not found');
    if (!order.isPaid) throw new Error('Order is not paid');

    await prisma.order.update({
      where: { id: orderId },
      data: {
        isDelivered: true,
        deliveredAt: new Date(),
      },
    });

    revalidateOrderPages(orderId);

    return {
      success: true,
      message: 'Order has been marked delivered',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
