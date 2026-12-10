import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getCategoryById } from '@/features/categories/queries';
import CategoryForm from '@/features/categories/components/admin/category-form';

export const metadata: Metadata = {
  title: 'Edit Category',
};

const EditCategoryPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const category = await getCategoryById(id);
  if (!category) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit category</h1>
      <CategoryForm category={category} />
    </div>
  );
};

export default EditCategoryPage;
