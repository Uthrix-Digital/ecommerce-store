import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import GalleryPhotoForm from '@/features/banners/components/admin/gallery-photo-form';

export const metadata: Metadata = {
  title: 'Add Photo',
};

const CreateGalleryPhotoPage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add photo</h1>
      <GalleryPhotoForm />
    </div>
  );
};

export default CreateGalleryPhotoPage;
