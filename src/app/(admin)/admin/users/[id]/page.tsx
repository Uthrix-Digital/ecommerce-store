import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUserById } from '@/features/users/queries';
import UpdateUserForm from '@/features/users/components/update-user-form';
import { requireAdmin } from '@/lib/auth/guards';

export const metadata: Metadata = {
  title: 'Update User',
};

const AdminUserUpdatePage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;

  const user = await getUserById(id);

  if (!user) notFound();

  return (
    <div className='space-y-8 max-w-lg mx-auto'>
      <h1 className='h2-bold'>Update User</h1>
      <UpdateUserForm user={user} />
    </div>
  );
};

export default AdminUserUpdatePage;
