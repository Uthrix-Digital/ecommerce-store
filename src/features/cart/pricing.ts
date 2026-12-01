import { CartItem } from '@/features/cart/types';
import { round2 } from '@/lib/utils';

// Amounts are in the store currency (config/currency.ts).
export const FREE_SHIPPING_THRESHOLD = 15000;
export const SHIPPING_FEE = 500;
export const TAX_RATE = 0.15;

// Calculate cart prices
export const calcPrice = (items: CartItem[]) => {
  const itemsPrice = round2(
      items.reduce((acc, item) => acc + Number(item.price) * item.qty, 0)
    ),
    shippingPrice = round2(
      itemsPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
    ),
    taxPrice = round2(TAX_RATE * itemsPrice),
    totalPrice = round2(itemsPrice + taxPrice + shippingPrice);

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice: taxPrice.toFixed(2),
    totalPrice: totalPrice.toFixed(2),
  };
};
