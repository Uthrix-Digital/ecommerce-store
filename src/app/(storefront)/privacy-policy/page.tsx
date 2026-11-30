import Link from 'next/link';
import { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/features/legal/components/legal-page';
import { CONTACT, emailHref } from '@/features/contact/info';
import { APP_NAME } from '@/config';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${APP_NAME} collects, uses and protects your personal information.`,
};

// Keep this in sync with what the app actually stores and the services it
// uses (prisma/schema.prisma, lib/payments, lib/email, middleware cookies).
const SECTIONS: LegalSection[] = [
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    content: (
      <>
        <p>We only collect what we need to run the shop:</p>
        <ul>
          <li>
            <strong>Account details:</strong> your name, email address and
            password when you register. Passwords are stored as a secure hash,
            never in plain text.
          </li>
          <li>
            <strong>Delivery details:</strong> the full name and address you
            enter at checkout (street, city, postal code and country).
          </li>
          <li>
            <strong>Orders and cart:</strong> the products in your cart, the
            orders you place, your chosen payment method, and payment and
            delivery status.
          </li>
          <li>
            <strong>Reviews:</strong> the rating, title and text of any product
            review you post, shown publicly with your name.
          </li>
          <li>
            <strong>Messages:</strong> if you email us (including through the
            contact form, which opens your own email app), we receive what you
            choose to send.
          </li>
        </ul>
        <p>
          We do <strong>not</strong> collect or store your card number. Card
          payments are handled directly by our payment provider.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-it',
    title: 'How we use your information',
    content: (
      <ul>
        <li>To create and manage your account and keep you signed in.</li>
        <li>To process, deliver and support your orders.</li>
        <li>To send order-related emails, such as your purchase receipt.</li>
        <li>To show your product reviews on the shop.</li>
        <li>To answer your questions and requests.</li>
        <li>To keep the shop secure and prevent fraud or misuse.</li>
      </ul>
    ),
  },
  {
    id: 'payments',
    title: 'Payments',
    content: (
      <p>
        Card payments are processed by Stripe and PayPal payments by PayPal.
        You enter your payment details on their secure forms, and they share
        only the payment result with us (for example the payment ID, status
        and the email used for payment). If you choose cash on delivery, no
        payment details are collected online.
      </p>
    ),
  },
  {
    id: 'sharing',
    title: 'Who we share it with',
    content: (
      <>
        <p>
          We do not sell or rent your personal information, and we do not use
          advertising networks. We share data only with service providers that
          help us run the shop, and only as needed:
        </p>
        <ul>
          <li>
            <strong>Payment providers</strong> (Stripe, PayPal) to take
            payments.
          </li>
          <li>
            <strong>Email provider</strong> (Resend) to send order emails.
          </li>
          <li>
            <strong>Hosting and database providers</strong> that store the
            shop&apos;s data securely.
          </li>
          <li>
            <strong>Delivery partners</strong>, who receive your name and
            delivery address to bring your order to you.
          </li>
        </ul>
        <p>
          We may also disclose information if the law requires it or to protect
          our customers and the shop.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    content: (
      <>
        <p>We use only essential cookies:</p>
        <ul>
          <li>
            a <strong>cart cookie</strong> that remembers your shopping cart,
            even before you sign in; and
          </li>
          <li>
            a <strong>sign-in cookie</strong> that keeps you logged in for up
            to 30 days.
          </li>
        </ul>
        <p>
          We do not use analytics or advertising cookies. If you block cookies,
          the cart and sign-in will not work.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    content: (
      <p>
        We keep your account information for as long as your account is open.
        We keep order records for as long as we need them for customer service
        and to meet tax and accounting obligations. When data is no longer
        needed, we delete it.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    content: (
      <p>
        We use encrypted connections (HTTPS), hashed passwords and trusted
        providers to protect your information. No system is completely secure,
        so please use a strong password that you do not use elsewhere, and
        contact us straight away if you think your account has been misused.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your choices and rights',
    content: (
      <>
        <p>
          You can view and update your name in{' '}
          <Link href='/user/profile'>your profile</Link>, update your delivery
          address at checkout, and see your orders in{' '}
          <Link href='/user/orders'>My orders</Link>.
        </p>
        <p>
          To request a copy of your data, ask us to correct it, or ask us to
          delete your account, email <a href={emailHref}>{CONTACT.email}</a>.
          We may need to keep some order records where the law requires it.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: "Children's privacy",
    content: (
      <p>
        We sell products for children, but our shop is meant to be used by
        parents and other adults. We do not knowingly collect personal
        information from children. If you believe a child has created an
        account, please contact us and we will delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    content: (
      <p>
        We may update this policy from time to time. When we do, we will
        change the &quot;Last updated&quot; date at the top of this page.
        Significant changes will be highlighted on the site.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    content: (
      <p>
        Questions about your privacy? Email{' '}
        <a href={emailHref}>{CONTACT.email}</a>, call {CONTACT.phone} (
        {CONTACT.hours}, {CONTACT.hoursTime}), or use our{' '}
        <Link href='/contact'>contact page</Link>.
      </p>
    ),
  },
];

const PrivacyPolicyPage = () => (
  <LegalPage
    title='Privacy Policy'
    updated='November 30, 2026'
    intro={
      <p>
        This policy explains what personal information {APP_NAME} (&quot;we&quot;,
        &quot;us&quot;) collects when you use our online store, how we use it,
        and the choices you have. We are an online-only store.
      </p>
    }
    sections={SECTIONS}
  />
);

export default PrivacyPolicyPage;
