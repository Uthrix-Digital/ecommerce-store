import CartTable from '@/features/cart/components/cart-table';
import { getMyCart } from '@/features/cart/queries';

export const metadata = {
  title: 'Shopping Cart',
};

const CartPage = async () => {
  const cart = await getMyCart();

  return (
    <div className='wrapper'>
      <CartTable cart={cart} />
    </div>
  );
};

export default CartPage;
