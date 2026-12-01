'use server';

import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import {
  insertProductSchema,
  updateProductSchema,
} from '@/features/products/schemas';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guards';
import {
  files,
  fileUrl,
  IMAGE_MAX_BYTES,
  imageExtension,
  IMMUTABLE_CACHE,
} from '@/lib/storage';
import {
  deleteUnusedProductImages,
  productImageUrls,
} from '@/features/products/service';
import { recordStockSet } from '@/features/products/stock';

// Upload a product image or banner to Neon Object Storage. Returns the
// app-relative URL to store in Product.images / Product.banner.
export async function uploadProductImage(formData: FormData) {
  await requireAdmin();

  try {
    const file = formData.get('file');
    if (!(file instanceof File) || file.size === 0) {
      throw new Error('Choose an image to upload');
    }

    const extension = imageExtension(file.type);
    if (!extension) {
      throw new Error('Images must be JPEG, PNG, WebP, GIF or AVIF');
    }
    if (file.size > IMAGE_MAX_BYTES) {
      throw new Error('Images must be 4 MB or smaller');
    }

    const key = `products/${crypto.randomUUID()}.${extension}`;
    await files.upload(key, file, {
      contentType: file.type,
      cacheControl: IMMUTABLE_CACHE,
    });

    return { success: true, message: 'Image uploaded', url: fileUrl(key) };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Refresh the admin list and the storefront pages that show products, so a
// change made in admin is live in the store at once
function revalidateProductPages(...slugs: string[]) {
  revalidatePath('/admin/products');
  revalidatePath('/');
  revalidatePath('/search');
  for (const slug of new Set(slugs)) revalidatePath(`/product/${slug}`);
}

// Delete a product
export async function deleteProduct(id: string) {
  await requireAdmin();

  try {
    const productExists = await prisma.product.findFirst({
      where: { id },
    });

    if (!productExists) throw new Error('Product not found');

    await prisma.product.delete({ where: { id } });
    await deleteUnusedProductImages(productImageUrls(productExists));

    revalidateProductPages(productExists.slug);

    return {
      success: true,
      message: 'Product deleted successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Create a product
export async function createProduct(data: z.infer<typeof insertProductSchema>) {
  const { userId } = await requireAdmin();

  try {
    const product = insertProductSchema.parse(data);
    await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({ data: product });
      await recordStockSet(tx, created, 0, {
        reason: 'PRODUCT_CREATED',
        userId,
      });
    });

    revalidateProductPages(product.slug);

    return {
      success: true,
      message: 'Product created successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Update a product
export async function updateProduct(data: z.infer<typeof updateProductSchema>) {
  const { userId } = await requireAdmin();

  try {
    const product = updateProductSchema.parse(data);
    const productExists = await prisma.product.findFirst({
      where: { id: product.id },
    });

    if (!productExists) throw new Error('Product not found');

    // The stock field sets the count; the ledger records the difference
    await prisma.$transaction(async (tx) => {
      const before = await tx.product.findUniqueOrThrow({
        where: { id: product.id },
        select: { stock: true },
      });
      const updated = await tx.product.update({
        where: { id: product.id },
        data: product,
      });
      await recordStockSet(tx, updated, before.stock, {
        reason: 'ADJUSTMENT',
        userId,
      });
    });

    // Delete the stored files of images removed in this edit
    const kept = new Set(productImageUrls(product));
    await deleteUnusedProductImages(
      productImageUrls(productExists).filter((url) => !kept.has(url))
    );

    revalidateProductPages(productExists.slug, product.slug);

    return {
      success: true,
      message: 'Product updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
