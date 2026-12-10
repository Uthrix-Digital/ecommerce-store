import { z } from 'zod';
import { insertCategorySchema } from '@/features/categories/schemas';

export type CategoryInput = z.input<typeof insertCategorySchema>;

// What the storefront needs to list and link a category
export type StoreCategory = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  // The newest product's first photo, for a category without an image
  fallbackImage: string | null;
  productCount: number;
};

// A choice in the product form's category picker
export type CategoryOption = {
  id: string;
  name: string;
  isActive: boolean;
};
