'use server';

import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { formatError } from '@/lib/utils';
import { getMyBag } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { insertOrderSchema } from '@/features/orders/schemas';
import { prisma } from '@/lib/db/prisma';
import { BagItem } from '@/features/bag/types';
import { isBankTransfer } from '@/features/checkout/payment-methods';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';
import { paymentProofError } from '@/features/checkout/bank-transfer';
import {
  deletePaymentSlip,
  uploadPaymentSlip,
} from '@/features/orders/payment-slips';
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

// The slip a bank transfer checkout sent, or null. A file input with nothing
// chosen still sends an empty, unnamed File, which is not a slip.
function slipFromForm(formData: FormData) {
  const value = formData.get('paymentSlip');
  if (!(value instanceof File)) return null;
  return value.size > 0 || value.name !== '' ? value : null;
}

// Create order and create the order items. `formData` carries what the
// place-order page showed: the payment method, and for a bank transfer the
// proof of payment (`paymentSlip` file and/or `slipSentOnWhatsApp`).
export async function createOrder(formData: FormData = new FormData()) {
  const { userId } = await requireUser();

  // Set once the slip is stored, so it can be removed if the order fails
  let slipKey: string | null = null;
  let orderCreated = false;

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

    // A saved method the store no longer offers (e.g. PayPal, or bank transfer
    // with no active bank account) must be re-picked
    if (!(await isPaymentMethodAvailable(user.paymentMethod))) {
      return {
        success: false,
        message: 'No payment method',
        redirectTo: '/payment-method',
      };
    }

    // The page showed one method; if it changed since (another tab), the
    // customer must see the current one before placing the order
    const shownMethod = formData.get('paymentMethod');
    if (typeof shownMethod === 'string' && shownMethod !== user.paymentMethod) {
      return {
        success: false,
        message: 'Your payment method changed. Please review your order.',
        redirectTo: '/place-order',
      };
    }

    // Bank transfer: the customer must upload the slip, or confirm they sent
    // it on WhatsApp (or both)
    const bankTransfer = isBankTransfer(user.paymentMethod);
    const slip = bankTransfer ? slipFromForm(formData) : null;
    const slipSentOnWhatsApp =
      bankTransfer && formData.get('slipSentOnWhatsApp') === 'true';

    if (bankTransfer) {
      const proofError = paymentProofError({
        slip,
        sentOnWhatsApp: slipSentOnWhatsApp,
      });
      if (proofError) return { success: false, message: proofError };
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
      slipSentOnWhatsApp,
    });

    // Stored last, after every check, so a refused order leaves no file
    if (slip) slipKey = await uploadPaymentSlip(slip);

    // Create a transaction to create order and order items in database
    const insertedOrderId = await prisma.$transaction(async (tx) => {
      // Create order
      const insertedOrder = await tx.order.create({
        data: { ...order, paymentSlip: slipKey },
      });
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
    orderCreated = true;

    return {
      success: true,
      message: 'Order created',
      redirectTo: `/order/${insertedOrderId}`,
    };
  } catch (error) {
    // The order was not saved, so nothing refers to the slip
    if (!orderCreated) await deletePaymentSlip(slipKey);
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
      select: { status: true, paymentSlip: true },
    });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') {
      throw new Error('Cancel this order first to put its stock back');
    }

    await prisma.order.delete({ where: { id } });
    // The bank transfer slip belongs to the order only
    await deletePaymentSlip(order.paymentSlip);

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
