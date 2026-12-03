import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getUserById } from '@/features/users/queries';
import UpdateUserForm from '@/features/users/components/update-user-form';
import { requireAdmin } from '@/lib/auth/guards';
import VerifiedBadge from '@/features/users/components/verified-badge';
import { formatPhone, phoneHref } from '@/lib/phone';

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
      <dl className='grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm'>
        <dt className='text-muted-foreground'>Phone</dt>
        <dd className='flex flex-wrap items-center gap-2'>
          {user.phoneNumber ? (
            <>
              <a
                href={phoneHref(user.phoneNumber)}
                className='font-semibold text-primary hover:underline'
              >
                {formatPhone(user.phoneNumber)}
              </a>
              <VerifiedBadge verified={user.phoneNumberVerified} />
            </>
          ) : (
            <span className='text-muted-foreground'>Not added</span>
          )}
        </dd>
      </dl>
      <UpdateUserForm user={user} />
    </div>
  );
};

export default AdminUserUpdatePage;
