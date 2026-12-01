import { z } from 'zod';

// New passwords: Better Auth's limits (minPasswordLength / maxPasswordLength)
const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

const passwordsMatch = (data: { password: string; confirmPassword: string }) =>
  data.password === data.confirmPassword;

const passwordMismatch = {
  message: "Passwords don't match",
  path: ['confirmPassword'],
};

// Schema for signing users in
export const signInFormSchema = z.object({
  email: z.string().email('Invalid email address'),
  // No length rule on sign-in: an older, shorter password must still work
  password: z.string().min(1, 'Password is required'),
});

// Schema for signing up a user
export const signUpFormSchema = z
  .object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for asking for a password reset link
export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Schema for choosing a new password from a reset link
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'This reset link is invalid'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for changing the password from the account page
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for adding a password to an account that only uses Google
export const setPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);
