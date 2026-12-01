'use server';

import { cookies } from 'next/headers';
import { BagItem } from '@/features/bag/types';
import { formatError } from '@/lib/utils';
import { getSession } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';
import { bagItemSchema, insertBagSchema } from '@/features/bag/schemas';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { getMyBag } from '@/features/bag/queries';
import { calcPrice } from '@/features/bag/pricing';

export async function addItemToBag(data: BagItem) {
  try {
    // Check for bag cookie
    const sessionCartId = (await cookies()).get('sessionCartId')?.value;
    if (!sessionCartId) throw new Error('Bag session not found');

    // Get session and user ID
    const session = await getSession();
    const userId = session?.user?.id ? (session.user.id as string) : undefined;

    // Get bag
    const bag = await getMyBag();

    // Parse and validate item
    const item = bagItemSchema.parse(data);

    // Find product in database
    const product = await prisma.product.findFirst({
      where: { id: item.productId },
    });
    if (!product) throw new Error('Product not found');

    if (!bag) {
      // Create new bag object
      const newBag = insertBagSchema.parse({
        userId: userId,
        items: [item],
        sessionCartId: sessionCartId,
        ...calcPrice([item]),
      });

      // Add to database
      await prisma.cart.create({
        data: newBag,
      });

      // Revalidate product page
      revalidatePath(`/product/${product.slug}`);

      return {
        success: true,
        message: `${product.name} added to bag`,
      };
    } else {
      // Check if item is already in bag
      const existItem = (bag.items as BagItem[]).find(
        (x) => x.productId === item.productId
      );

      if (existItem) {
        // Check stock
        if (product.stock < existItem.qty + 1) {
          throw new Error('Not enough stock');
        }

        // Increase the quantity
        (bag.items as BagItem[]).find(
          (x) => x.productId === item.productId
        )!.qty = existItem.qty + 1;
      } else {
        // If item does not exist in bag
        // Check stock
        if (product.stock < 1) throw new Error('Not enough stock');

        // Add item to the bag.items
        bag.items.push(item);
      }

      // Save to database
      await prisma.cart.update({
        where: { id: bag.id },
        data: {
          items: bag.items as Prisma.CartUpdateitemsInput[],
          ...calcPrice(bag.items as BagItem[]),
        },
      });

      revalidatePath(`/product/${product.slug}`);

      return {
        success: true,
        message: `${product.name} ${
          existItem ? 'updated in' : 'added to'
        } bag`,
      };
    }
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

export async function removeItemFromBag(productId: string) {
  try {
    // Check for bag cookie
    const sessionCartId = (await cookies()).get('sessionCartId')?.value;
    if (!sessionCartId) throw new Error('Bag session not found');

    // Get Product
    const product = await prisma.product.findFirst({
      where: { id: productId },
    });
    if (!product) throw new Error('Product not found');

    // Get user bag
    const bag = await getMyBag();
    if (!bag) throw new Error('Bag not found');

    // Check for item
    const exist = (bag.items as BagItem[]).find(
      (x) => x.productId === productId
    );
    if (!exist) throw new Error('Item not found');

    // Check if only one in qty
    if (exist.qty === 1) {
      // Remove from bag
      bag.items = (bag.items as BagItem[]).filter(
        (x) => x.productId !== exist.productId
      );
    } else {
      // Decrease qty
      (bag.items as BagItem[]).find((x) => x.productId === productId)!.qty =
        exist.qty - 1;
    }

    // Update bag in database
    await prisma.cart.update({
      where: { id: bag.id },
      data: {
        items: bag.items as Prisma.CartUpdateitemsInput[],
        ...calcPrice(bag.items as BagItem[]),
      },
    });

    revalidatePath(`/product/${product.slug}`);

    return {
      success: true,
      message: `${product.name} was removed from bag`,
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
