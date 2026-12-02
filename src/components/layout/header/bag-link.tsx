import BagDrawer from '@/features/bag/components/bag-drawer';
import { getHeaderBag } from '@/components/layout/header-bag';

const BagLink = async () => {
  const bag = await getHeaderBag();
  return <BagDrawer bag={bag} />;
};

export default BagLink;
