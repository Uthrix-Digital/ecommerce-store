import CartDrawer from '@/features/cart/components/cart-drawer';
import { getMyCart } from '@/features/cart/queries';

const getCart = async () => {
  try {
    return await getMyCart();
  } catch {
    // No cart cookie yet (first visit)
    return undefined;
  }
};

const CartLink = async () => {
  const cart = await getCart();
  return <CartDrawer cart={cart} />;
};

export default CartLink;
