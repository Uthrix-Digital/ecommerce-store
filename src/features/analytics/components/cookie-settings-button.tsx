'use client';

import { useConsent, writeConsent } from '@/features/analytics/consent';
import { setPixelConsent } from '@/features/analytics/pixel';

// On the privacy policy: forget the cookie choice so the banner asks again.
// A pixel already loaded on this page stops sending until the new answer.
const CookieSettingsButton = () => {
  const consent = useConsent();

  const reset = () => {
    setPixelConsent(false);
    writeConsent(null);
  };

  return (
    <p>
      Your current choice:{' '}
      <strong>
        {consent === 'granted'
          ? 'advertising cookies allowed'
          : consent === 'denied'
            ? 'advertising cookies declined'
            : 'not chosen yet'}
      </strong>
      .{' '}
      {consent && (
        <button
          type='button'
          onClick={reset}
          className='font-semibold text-brand-blue underline-offset-2 hover:underline'
        >
          Change cookie choice
        </button>
      )}
    </p>
  );
};

export default CookieSettingsButton;
