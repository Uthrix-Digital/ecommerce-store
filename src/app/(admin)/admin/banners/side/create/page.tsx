import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import SideBannerForm from '@/features/banners/components/admin/side-banner-form';

export const metadata: Metadata = {
  title: 'Add Side Card',
};

const CreateSideBannerPage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add side card</h1>
      <SideBannerForm />
    </div>
  );
};

export default CreateSideBannerPage;
