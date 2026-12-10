import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getProductOptions } from '@/features/products/queries';
import { getCampaignById } from '@/features/campaigns/queries';
import CampaignForm from '@/features/campaigns/components/admin/campaign-form';

export const metadata: Metadata = {
  title: 'Edit campaign',
};

const EditCampaignPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const [campaign, products] = await Promise.all([
    getCampaignById(id),
    getProductOptions(),
  ]);
  if (!campaign) return notFound();

  return (
    <div className='mx-auto max-w-4xl space-y-8'>
      <h1 className='h2-bold'>Edit campaign</h1>
      <CampaignForm
        products={products}
        campaign={{
          ...campaign,
          objective: campaign.objective ?? '',
          platform: campaign.platform ?? '',
          adFormat: campaign.adFormat ?? '',
          productId: campaign.productId ?? '',
          startDate: campaign.startDate ?? '',
          endDate: campaign.endDate ?? '',
          audience: campaign.audience ?? '',
        }}
      />
    </div>
  );
};

export default EditCampaignPage;
