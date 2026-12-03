import BagTable from '@/features/bag/components/bag-table';
import { getMyBag } from '@/features/bag/queries';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import { noIndex } from '@/lib/metadata';

export const metadata = {
  title: 'Shopping Bag',
  robots: noIndex,
};

const BagPage = async () => {
  const bag = await getMyBag();

  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Your shopping bag' }]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-10 max-md:!pb-28 max-md:!pt-6'>
        <h1 className='section-title'>Your Bag</h1>
        <BagTable bag={bag} />
      </div>
    </>
  );
};

export default BagPage;
