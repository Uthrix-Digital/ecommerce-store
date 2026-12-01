import { z } from 'zod';
import { signInFormSchema, signUpFormSchema } from '@/features/auth/schemas';

export const signInDefaultValues: z.input<typeof signInFormSchema> = {
  email: '',
  password: '',
};

export const signUpDefaultValues: z.input<typeof signUpFormSchema> = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};
