import BagDrawer from '@/features/bag/components/bag-drawer';
import { getMyBag } from '@/features/bag/queries';

const getBag = async () => {
  try {
    return await getMyBag();
  } catch {
    // No bag cookie yet (first visit)
    return undefined;
  }
};

const BagLink = async () => {
  const bag = await getBag();
  return <BagDrawer bag={bag} />;
};

export default BagLink;
