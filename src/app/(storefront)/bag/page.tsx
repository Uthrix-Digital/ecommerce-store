import CartTable from '@/features/cart/components/cart-table';
import { getMyCart } from '@/features/cart/queries';
import Breadcrumbs from '@/components/shared/breadcrumbs';

export const metadata = {
  title: 'Shopping Cart',
};

const CartPage = async () => {
  const cart = await getMyCart();

  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Your shopping cart' }]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-10'>
        <h1 className='section-title'>Your Cart</h1>
        <CartTable cart={cart} />
      </div>
    </>
  );
};

export default CartPage;
