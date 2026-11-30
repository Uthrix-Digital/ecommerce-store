# Auth migration plan: Auth.js v5 → Better Auth

Status (2026-11-30): Phase 0 and Phase 1 done. Phase 2 (cutover) is next.

The store is not live yet, so the schema was changed in place (no
expand/contract dance for the auth tables).

## Why

- Auth.js is in security-only maintenance under the Better Auth team, and
  `next-auth` v5 never left beta. New features land in Better Auth.
- The current setup has authorization holes that come from its shape, not the
  library: server actions that trust `session?.user?.id` without checking it,
  JWT roles that go stale for up to 30 days, and unsalted HMAC password hashes.

## Target architecture

Three layers, each with one job:

| Layer             | File                                  | Job                                                                                                                           | Security boundary?       |
| ----------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Proxy             | `src/proxy.ts`                        | Redirect obviously signed-out visitors from protected paths (cookie present? yes/no). Issue the guest `sessionCartId` cookie. | **No** — optimistic only |
| Data access layer | `src/lib/auth/guards.ts`              | `getSession()` (cached per request), `requireUser()`, `requireAdmin()`, `requireOrderAccess()`                                | **Yes**                  |
| Actions / queries | `features/*/actions.ts`, `queries.ts` | Call a guard first, then scope every Prisma query by the guard's `userId`                                                     | **Yes**                  |

Rules that follow from this:

1. Every `'use server'` export calls a guard on its first line. No exceptions
   for "read-only" actions.
2. Guards return a non-empty `userId` or stop execution. A Prisma `where` never
   receives `undefined` from the session.
3. Ownership is checked in the DAL (`requireOrderAccess(orderId)`), not in pages.
4. Layouts do not count as protection (they don't re-run on client navigation),
   but `app/admin/layout.tsx` still gets `requireAdmin()` as a backstop.

### Better Auth configuration (sketch)

```ts
// src/lib/auth/index.ts
import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins';
import { prisma } from '@/lib/db/prisma';
import { hashPassword, verifyPassword } from './password';
import { authHooks } from './hooks';

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  advanced: { database: { generateId: false } }, // keep gen_random_uuid()
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8, // verify option name against docs
    password: { hash: hashPassword, verify: verifyPassword },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days, same as today
    updateAge: 60 * 60 * 24, // slide expiry once a day
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  hooks: authHooks, // guest cart merge, legacy hash upgrade
  plugins: [admin(), nextCookies()], // nextCookies must be last
});
```

```ts
// src/lib/auth/guards.ts
import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);

export async function requireUser() {
  const session = await getSession();
  if (!session?.user.id) redirect('/sign-in');
  return { session, userId: session.user.id };
}

// fresh: true skips the 5-minute cookie cache, so a demoted or banned admin
// loses access immediately. Use it for every admin mutation.
export async function requireAdmin({ fresh = false } = {}) {
  const session = fresh
    ? await auth.api.getSession({
        headers: await headers(),
        query: { disableCookieCache: true },
      })
    : await getSession();
  if (session?.user.role !== 'admin') redirect('/unauthorized');
  return { session, userId: session.user.id };
}
```

`requireUser()` now redirects instead of throwing. That works for pages and for
server actions (the client follows the redirect). Keep calling guards
**outside** `try`, as today, so `formatError` doesn't swallow the redirect.

## Phases

The rule from `docs/DEPLOYMENT.md` still applies: a migration runs before the
new code is live, so each migration must work with the code it replaces.
Phase 1 was written so the current Auth.js code keeps working on the new
schema.

### Phase 0 — Fix authorization on the current stack (done)

Independent of the library swap, and it shrinks the swap later because the
swap then only changes the inside of `guards.ts`.

- [x] Rewrite `src/lib/auth/guards.ts` with `getSession` (wrapping today's
      `auth()` in `cache`), `requireUser`, `requireAdmin`, `requireOrderAccess`.
- [x] `features/users/actions.ts`: `updateUserAddress`,
      `updateUserPaymentMethod`, `updateProfile` → `requireUser()` and
      `where: { id: userId }`. **This is the critical hole.**
- [x] `features/users/actions.ts` `updateUser`: block admins from changing
      their own role; `deleteUser`: block self-delete.
- [x] `features/orders/actions.ts` `createOrder`, `features/reviews/actions.ts`,
      `features/orders/queries.ts` `getMyOrders` → `requireUser()`.
- [x] `app/(checkout)/order/[id]/page.tsx` → `requireOrderAccess(id)`.
- [x] `app/admin/layout.tsx` → `await requireAdmin()` (backstop).
- [x] `app/api/uploadthing/core.ts` → admin only (uploads are product images).
- [x] Sign-in `callbackUrl`: accept only same-origin relative paths.
- [x] Unit tests for the guards (mock `auth()`), including "no session →
      redirect, never a query".

### Phase 1 — Move the auth tables to Better Auth's schema (done)

Migration `prisma/migrations/20261130180000_better_auth_schema`. The models
were checked against `npx auth@1.7.29 generate` (Better Auth's own schema
generator, with the admin plugin) and are applied to the Neon `development`
branch.

- [x] `Account` and `Session` reshaped in place to Better Auth's fields, with a
      uuid `id` primary key (the Auth.js composite / token keys are gone).
      Both tables were empty: Auth.js used JWT sessions and Credentials only.
- [x] `VerificationToken` replaced by `Verification` (also empty).
- [x] `User.emailVerified` converted from timestamp to boolean in place
      (`USING "emailVerified" IS NOT NULL`). Admin plugin columns added:
      `banned`, `banReason`, `banExpires`. `role` already matched.
- [x] Every user with a password got a `credential` `Account` row
      (`accountId` = user id, `password` = the legacy HMAC hash).
- [x] Seed creates the credential `Account` row too.
- [x] Dry-run in a rolled-back transaction, then applied; `prisma migrate diff`
      shows no drift.

Decisions:

- Table and model names stay as they are (`User`, `Account`, `Session`,
  `Verification`). Better Auth's Prisma adapter addresses models by name, so
  no `modelName` or `fields` mapping is needed. (Its generator also adds
  `@@map("user")` etc.; that would only rename tables, so it was left out.)
- IDs stay database-generated uuids, so Better Auth must run with
  `advanced: { database: { generateId: false } }`.
- `User.password` stays until the cutover because Auth.js still signs in
  with it.

### Phase 2 — Cut over (one PR)

**Passwords** (`src/lib/auth/password.ts`):

- `hashPassword` → Better Auth's default scrypt hasher.
- `verifyPassword({ hash, password })` → if `hash` is a 64-char hex string (the
  legacy HMAC format), compare with the old HMAC using
  `crypto.timingSafeEqual`; otherwise use Better Auth's scrypt verify.
- After a successful legacy sign-in, re-hash with scrypt and update
  `Account.password` (in the after-hook below). `ENCRYPTION_KEY` stays
  until no legacy hashes remain.
- Confirm the export path of Better Auth's own scrypt hash/verify helpers
  (`better-auth/crypto`) before relying on it.

**Hooks** (`src/lib/auth/hooks.ts`, `hooks.after` via `createAuthMiddleware`):

- On `/sign-in/email` and `/sign-up/email` with a `newSession`: read the
  `sessionCartId` cookie and merge the guest cart into the user's cart. Fix the
  current behaviour: only replace the user's cart if the guest cart has items,
  otherwise keep the saved one.
- On `/sign-in/email`: upgrade a legacy password hash (see above).
- Verify that `ctx.getCookie` sees request cookies in an after-hook; the docs
  only show it in a generic example.

**Routes and proxy:**

- [ ] Delete `app/api/auth/[...nextauth]`; add `app/api/auth/[...all]/route.ts`
      with `toNextJsHandler(auth)`.
- [ ] Rename `src/middleware.ts` → `src/proxy.ts`, export `proxy`. Use
      `getSessionCookie(request)` from `better-auth/cookies` for the protected
      path redirect, and keep the `sessionCartId` cookie logic.
- [ ] Delete `src/lib/auth/config.ts` (edge-safe config no longer needed).

**Server code** — swap `auth()` for the DAL. Files that import from
`@/lib/auth` today:

- Pages: `(account)/user/profile`, `(auth)/sign-in`, `(auth)/sign-up`,
  `(checkout)/order/[id]`, `payment-method`, `place-order`, `shipping-address`,
  `(storefront)/product/[slug]`, all `admin/*` pages.
- Layout bits: `components/layout/header/menu.tsx`, `toolbar.tsx`,
  `features/auth/components/user-button.tsx` → `getSession()`.
- Features: `cart/actions.ts`, `cart/queries.ts`, `orders/actions.ts`,
  `orders/queries.ts`, `products/actions.ts`, `reviews/actions.ts`,
  `users/actions.ts`, `users/queries.ts`, `api/uploadthing/core.ts`.

**Auth actions** (`features/auth/actions.ts`, forms keep `useActionState`):

- `signInWithCredentials` → `auth.api.signInEmail({ body, headers })`, then
  `redirect(safeCallbackUrl)`. `nextCookies()` sets the cookie.
- `signUpUser` → `auth.api.signUpEmail({ body: { name, email, password } })`.
  Raise the Zod minimum to 8 to match Better Auth.
- `signOutUser` → `auth.api.signOut({ headers })`. Instead of deleting the
  user's cart, rotate the `sessionCartId` cookie so the next visitor on this
  browser gets a fresh guest cart and the user keeps theirs.

**Admin user management** (`features/users/actions.ts`):

- Role change → `auth.api.setRole(...)` plus `revokeUserSessions` for that user,
  so the change applies on their next request.
- Optional: expose ban/unban using the admin plugin.

**Client:**

- `features/users/components/profile-form.tsx`: replace `useSession`/
  `SessionProvider` with props from the server page plus `router.refresh()`
  after saving. Add `src/lib/auth/client.ts` (`createAuthClient` +
  `adminClient()`) only if a client component still needs live session data.
- Delete `src/types/next-auth.d.ts`; use `typeof auth.$Infer.Session`.

**Seed** (`prisma/seed/seed.ts`): hash with scrypt (it already creates the
`credential` `Account` row) and stop writing `User.password`. Keep `admin@example.com` / `123456`, or switch the
seed password to 8+ characters and update CLAUDE.md.

**Env:**

- Add `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in every Vercel environment.
  Set `trustedOrigins` for the `dev.` domain and preview URLs.
- Keep `ENCRYPTION_KEY` (legacy hashes).
- `AUTH_SECRET`, `NEXTAUTH_URL` and `AUTH_TRUST_HOST` become unused; remove them
  in Phase 3.

**Release:**

- [ ] Typecheck, lint and tests pass. Add tests for the legacy/scrypt verify
      split and the guards.
- [ ] Manual pass on `dev.`:
  - sign up, sign in, sign out;
  - a seeded legacy user signs in, and the hash is upgraded;
  - guest cart merges on sign-in;
  - a non-admin is blocked from `/admin` and from admin actions;
  - demoting an admin locks them out;
  - users can only open their own orders.
- [ ] Cutover migration: re-run the Phase 1 credential backfill for users
      who signed up on Auth.js after Phase 1 (`INSERT … WHERE NOT EXISTS`),
      then drop `User.password`.
- [ ] Expected: everyone is signed out once, because old JWT cookies are
      ignored. Guest carts survive.

**Rollback:** not live yet, so roll forward instead of back.

### Phase 3 — Clean up

- [ ] Remove `next-auth`, `@auth/core`, `@auth/prisma-adapter`, and the unused
      `AUTH_*` / `NEXTAUTH_*` env vars.
- [ ] Count legacy (64-hex) hashes left in `Account.password`. If any remain,
      keep the legacy verifier and `ENCRYPTION_KEY`, or force a password reset
      (that needs email reset wired up through `sendResetPassword`).
- [ ] Update CLAUDE.md (Auth section, Data model, Gotchas) and
      `docs/DEPLOYMENT.md`.

## Open questions

1. Email verification and password reset: Better Auth supports both, and Resend
   is already set up for receipts. Add them now, or as a follow-up?
2. Social sign-in (Google): easy to add later with `socialProviders`. Wanted?
3. Seed admin password `123456` is below Better Auth's 8-character default.
   Lower the minimum for dev only, or change the seed password?

## Not verified yet

These came from reading the docs and need a quick spike to confirm:

- `minPasswordLength` option name.
- Export path for Better Auth's scrypt helpers.
- Cookie access inside `hooks.after`.
