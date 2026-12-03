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
import { transitionOrderStatus } from '@/features/orders/service';
import { isOrderStatus, ORDER_STATUS_LABELS } from '@/features/orders/status';

// Refresh both views of an order (the admin's and the customer's) and the
// pages that show stock
function revalidateOrderPages(orderId: string) {
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath('/admin/overview');
  revalidatePath(`/order/${orderId}`);
  revalidatePath('/user/profile');
  // Paying or cancelling changes stock
  revalidatePath('/admin/products');
  revalidatePath('/product/[slug]', 'page');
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

    // Cash on delivery: the courier needs a phone number to call. Accounts
    // from before phones were collected add one on the shipping step.
    if (!user.address || !user.phoneNumber) {
      return {
        success: false,
        message: user.address ? 'No phone number' : 'No shipping address',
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
      // Snapshot of the address and phone as they are now
      shippingAddress: {
        ...(user.address as object),
        phone: user.phoneNumber,
        phoneVerified: user.phoneNumberVerified,
      },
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

// Delete an order. A paid order that hasn't been delivered still holds its
// stock, so it has to be cancelled first (which puts the stock back).
export async function deleteOrder(id: string) {
  await requireAdmin();

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      select: { status: true },
    });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') {
      throw new Error('Cancel this order first to put its stock back');
    }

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

// Move an order to a new status (PAID records the cash collected on
// delivery). The allowed moves are in features/orders/status.ts.
export async function updateOrderStatus(orderId: string, status: string) {
  const { userId } = await requireAdmin();

  try {
    if (!isOrderStatus(status)) throw new Error('Invalid order status');

    await transitionOrderStatus({ orderId, to: status, actorId: userId });

    revalidateOrderPages(orderId);

    return {
      success: true,
      message: `Order marked ${ORDER_STATUS_LABELS[status].toLowerCase()}`,
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
