import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import HeroSlideForm from '@/features/banners/components/admin/hero-slide-form';

export const metadata: Metadata = {
  title: 'Add Slide',
};

const CreateSlidePage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add slide</h1>
      <HeroSlideForm />
    </div>
  );
};

export default CreateSlidePage;
