import { z } from 'zod';
import { signInFormSchema, signUpFormSchema } from '@/features/auth/schemas';

// Prefills the seeded admin in local development only; never in a deployed
// build, where it would advertise the admin's credentials.
const isDev = process.env.NODE_ENV === 'development';

export const signInDefaultValues: z.input<typeof signInFormSchema> = {
  email: isDev ? 'admin@example.com' : '',
  password: isDev ? '12345678' : '',
};

export const signUpDefaultValues: z.input<typeof signUpFormSchema> = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};
