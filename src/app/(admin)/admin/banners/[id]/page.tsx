import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getHeroSlideById } from '@/features/banners/queries';
import HeroSlideForm from '@/features/banners/components/admin/hero-slide-form';

export const metadata: Metadata = {
  title: 'Edit Slide',
};

const EditSlidePage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const slide = await getHeroSlideById(id);
  if (!slide) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit slide</h1>
      <HeroSlideForm slide={slide} />
    </div>
  );
};

export default EditSlidePage;
