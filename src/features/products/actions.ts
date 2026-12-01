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

// Delete a product
export async function deleteProduct(id: string) {
  await requireAdmin();

  try {
    const productExists = await prisma.product.findFirst({
      where: { id },
    });

    if (!productExists) throw new Error('Product not found');

    await prisma.product.delete({ where: { id } });

    revalidatePath('/admin/products');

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
  await requireAdmin();

  try {
    const product = insertProductSchema.parse(data);
    await prisma.product.create({ data: product });

    revalidatePath('/admin/products');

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
  await requireAdmin();

  try {
    const product = updateProductSchema.parse(data);
    const productExists = await prisma.product.findFirst({
      where: { id: product.id },
    });

    if (!productExists) throw new Error('Product not found');

    await prisma.product.update({
      where: { id: product.id },
      data: product,
    });

    revalidatePath('/admin/products');

    return {
      success: true,
      message: 'Product updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
