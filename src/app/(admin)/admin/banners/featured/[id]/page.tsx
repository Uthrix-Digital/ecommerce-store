import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getFeaturedBannerById } from '@/features/banners/queries';
import FeaturedBannerForm from '@/features/banners/components/admin/featured-banner-form';

export const metadata: Metadata = {
  title: 'Edit Featured Banner',
};

const EditFeaturedBannerPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;
  const banner = await getFeaturedBannerById(id);
  if (!banner) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit featured banner</h1>
      <FeaturedBannerForm banner={banner} />
    </div>
  );
};

export default EditFeaturedBannerPage;
