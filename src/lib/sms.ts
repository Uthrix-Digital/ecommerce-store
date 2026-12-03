import 'server-only';

// SMS through Text.lk (https://text.lk/docs/send-sms/). Set
// TEXTLK_API_TOKEN and TEXTLK_SENDER_ID (an approved sender ID, max 11
// characters). Without them, `next dev` prints the message to the server
// console instead, the way auth emails print their links.

const API_URL = 'https://app.text.lk/api/v3/sms/send';
const TOKEN = process.env.TEXTLK_API_TOKEN;
const SENDER_ID = process.env.TEXTLK_SENDER_ID;
const isDev = process.env.NODE_ENV === 'development';

export const isSmsConfigured = Boolean(TOKEN && SENDER_ID);

// Whether texts can go out: a configured provider, or `next dev`, which
// prints them. Until then the account page hides phone verification.
export const canSendSms = isSmsConfigured || isDev;

/** Throws when the message could not be sent (outside `next dev`) */
export async function sendSms(to: string, message: string): Promise<void> {
  if (isDev) console.log(`[sms] → ${to}\n${message}`);

  if (!isSmsConfigured) {
    if (isDev) return;
    throw new Error('Text messages are not available right now');
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        // Text.lk wants the number without the +
        recipient: to.replace(/^\+/, ''),
        sender_id: SENDER_ID,
        type: 'plain',
        message,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json().catch(() => null)) as {
      status?: string;
      message?: string;
    } | null;

    if (!res.ok || data?.status !== 'success') {
      throw new Error(data?.message || `HTTP ${res.status}`);
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    if (isDev) {
      console.warn(`[sms] not sent: ${reason}`);
      return;
    }
    console.error(`[sms] not sent to ${to.slice(0, 5)}…: ${reason}`);
    throw new Error('We could not send the text message. Please try again.');
  }
}
