import { BagItem } from '@/features/bag/types';
import { round2 } from '@/lib/utils';

// Amounts are in the store currency (config/currency.ts).
export const FREE_SHIPPING_THRESHOLD = 6000;
export const SHIPPING_FEE = 450;

// Calculate bag prices. No tax is charged: taxPrice stays in the result
// (and on Cart/Order) as 0.00, so older orders that did pay tax still add up.
export const calcPrice = (items: BagItem[]) => {
  const itemsPrice = round2(
      items.reduce((acc, item) => acc + Number(item.price) * item.qty, 0)
    ),
    shippingPrice = round2(
      itemsPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
    ),
    totalPrice = round2(itemsPrice + shippingPrice);

  return {
    itemsPrice: itemsPrice.toFixed(2),
    shippingPrice: shippingPrice.toFixed(2),
    taxPrice: '0.00',
    totalPrice: totalPrice.toFixed(2),
  };
};
