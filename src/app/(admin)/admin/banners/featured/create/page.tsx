import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import FeaturedBannerForm from '@/features/banners/components/admin/featured-banner-form';

export const metadata: Metadata = {
  title: 'Add Featured Banner',
};

const CreateFeaturedBannerPage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add featured banner</h1>
      <FeaturedBannerForm />
    </div>
  );
};

export default CreateFeaturedBannerPage;
