'use client';

import { useRef, useState } from 'react';
import { meetsPasswordRules } from '@/features/auth/schemas';

// State for a "new password + confirm" pair, with live checks
export function useNewPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // Flag a mismatch as soon as the confirmation can no longer match (it stops
  // being the start of the password), or once the user leaves the field or
  // submits. Not while they are still typing a correct confirmation.
  const [showMismatch, setShowMismatch] = useState(false);
  const confirmRef = useRef<HTMLInputElement>(null);

  const passwordsMatch = password === confirmPassword;
  const mismatch =
    !passwordsMatch &&
    (showMismatch ||
      (confirmPassword !== '' && !password.startsWith(confirmPassword)));
  const matched = passwordsMatch && confirmPassword !== '';
  const passwordValid = meetsPasswordRules(password);

  return {
    password,
    confirmPassword,
    mismatch,
    matched,
    // Both rules met and confirmed: ready to submit
    ready: matched && passwordValid,
    confirmRef,
    passwordProps: {
      value: password,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setPassword(e.target.value),
    },
    confirmProps: {
      ref: confirmRef,
      value: confirmPassword,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setConfirmPassword(e.target.value),
      onBlur: () => setShowMismatch(confirmPassword !== ''),
      'aria-invalid': mismatch || undefined,
    },
    // On submit: true when the pair can be sent, else shows the mismatch and
    // focuses the confirmation
    checkBeforeSubmit: () => {
      if (passwordsMatch) return true;
      setShowMismatch(true);
      confirmRef.current?.focus();
      return false;
    },
  };
}
