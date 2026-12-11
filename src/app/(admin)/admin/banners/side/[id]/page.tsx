import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getSideBannerById } from '@/features/banners/queries';
import SideBannerForm from '@/features/banners/components/admin/side-banner-form';

export const metadata: Metadata = {
  title: 'Edit Side Card',
};

const EditSideBannerPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;
  const banner = await getSideBannerById(id);
  if (!banner) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit side card</h1>
      <SideBannerForm banner={banner} />
    </div>
  );
};

export default EditSideBannerPage;
