import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import CategoryForm from '@/features/categories/components/admin/category-form';

export const metadata: Metadata = {
  title: 'Add Category',
};

const CreateCategoryPage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add category</h1>
      <CategoryForm />
    </div>
  );
};

export default CreateCategoryPage;
