import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { getProductOptions } from '@/features/products/queries';
import CampaignForm from '@/features/campaigns/components/admin/campaign-form';

export const metadata: Metadata = {
  title: 'Add campaign',
};

const CreateCampaignPage = async () => {
  await requireAdmin();

  const products = await getProductOptions();

  return (
    <div className='mx-auto max-w-4xl space-y-8'>
      <h1 className='h2-bold'>Add campaign</h1>
      <CampaignForm products={products} />
    </div>
  );
};

export default CreateCampaignPage;
