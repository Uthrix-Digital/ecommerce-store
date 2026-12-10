import { round2 } from '@/lib/utils/format';

// Totals of an order entered in the admin: item lines at the price agreed
// with the customer, plus the delivery charge. No tax is charged.
export function manualOrderTotals(
  items: readonly { qty: number | string; price: number | string }[],
  deliveryCharge: number | string
) {
  const itemsPrice = round2(
    items.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    )
  );
  const shippingPrice = round2(Number(deliveryCharge) || 0);
  return {
    itemsPrice,
    shippingPrice,
    taxPrice: 0,
    totalPrice: round2(itemsPrice + shippingPrice),
  };
}
