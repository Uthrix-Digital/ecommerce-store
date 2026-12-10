import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getGalleryPhotoById } from '@/features/banners/queries';
import GalleryPhotoForm from '@/features/banners/components/admin/gallery-photo-form';

export const metadata: Metadata = {
  title: 'Edit Photo',
};

const EditGalleryPhotoPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;
  const photo = await getGalleryPhotoById(id);
  if (!photo) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit photo</h1>
      <GalleryPhotoForm photo={photo} />
    </div>
  );
};

export default EditGalleryPhotoPage;
