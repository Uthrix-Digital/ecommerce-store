import { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import ProfileForm from '@/features/users/components/profile-form';

export const metadata: Metadata = {
  title: 'Customer Profile',
};

const Profile = async () => {
  const { session } = await requireUser();

  return (
    <div className='max-w-md mx-auto space-y-4'>
      <h2 className='h2-bold'>Profile</h2>
      <ProfileForm name={session.user.name} email={session.user.email} />
    </div>
  );
};

export default Profile;
