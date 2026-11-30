# CLAUDE.md

Prostore — full-stack e-commerce app. Next.js 16 (App Router, RSC) + React 19 + TypeScript (strict) + Prisma 6 on Neon Postgres + NextAuth v5 (beta) + Tailwind 3 / shadcn/ui.

## Commands
- Next 16 needs **Node ≥ 20.9**. The Bash tool's `node` is 18, so run `npm run build` and `npm run dev` from PowerShell, which has Node 24 via nvm.
- `npm run dev` · `npm run build` · `npm run lint` (`eslint src`) · `npm test` (Jest + ts-jest, tests in `src/**/__tests__`)
- `npx prisma migrate dev --name <name>` after editing `prisma/schema.prisma` (`postinstall` runs `prisma generate`)
- `npm run db:seed` — **wipes** products/users/accounts/sessions, then reseeds from `prisma/seed/sample-data.ts`
- `npx prisma studio` · `npm run email` previews React Email templates on :3001
- Both `package-lock.json` and `bun.lock` exist. Use npm.

## Layout (alias `@/*` → `src/*`)
```
src/
  app/                    routes only: pages, layouts, route handlers
    (storefront)/         / · /product/[slug] · /search · /cart   (header+footer layout)
    (checkout)/           /shipping-address · /payment-method · /place-order · /order/[id]
    (account)/user/       /user/orders · /user/profile
    (auth)/               /sign-in · /sign-up
    admin/                /admin/* (overview, products, orders, users)
    api/                  auth/[...nextauth] · uploadthing · webhooks/stripe
  features/<domain>/      products · cart · orders · reviews · users · auth · checkout
    queries.ts            reads; `import 'server-only'`; call from server components
    actions.ts            'use server' mutations (+ reads that client components need)
    service.ts            server-only internals (orders: updateOrderToPaid)
    schemas.ts            Zod schemas · types.ts → z.infer types
    components/           that domain's components (client forms, tables, cards)
  components/ui/          shadcn primitives (add via shadcn CLI)
  components/layout/      header/*, footer, admin-search
  components/shared/      pagination, delete-dialog, deal-countdown, icon-boxes…
  lib/auth/               index.ts (NextAuth: auth/signIn/signOut) · config.ts (edge-safe) · guards.ts
  lib/db/prisma.ts        Prisma + Neon adapter; $extends turns Decimals into strings
  lib/payments/           paypal.ts · stripe.ts (getStripe(), lazy)
  lib/email/              Resend + React Email (sendPurchaseReceipt)
  lib/utils/              cn, format (currency/date/round2), errors (formatError), serialize, url
  lib/validation.ts       shared Zod primitives (currency)
  config/                 constants.ts (env-backed) · defaults.ts (form defaults); import from '@/config'
  middleware.ts           NextAuth edge middleware (protected paths + guest cart cookie)
prisma/                   schema.prisma, migrations/, seed/
```

## Adding a feature: where things go
- New page → `src/app/<group>/...`. Keep it thin: fetch via `features/x/queries.ts` and render components from `features/x/components`.
- Read used only by server components → `queries.ts`. Never put reads in `actions.ts`: every export of a `'use server'` file is a public endpoint.
- Mutation, or a read a `'use client'` file must call → `actions.ts`.
- Code that must never be client-callable (payment confirmation, etc.) → `service.ts` with `import 'server-only'`.
- Cross-feature imports are fine (`orders` uses `cart/queries`, `checkout/schemas`). Import by full path, e.g. `@/features/cart/queries`. There are no feature barrels.

## Conventions
- **Server action shape**: `try { schema.parse(data); prisma...; revalidatePath(...); return { success: true, message } } catch (e) { return { success: false, message: formatError(e) } }`.
- **Guards** (`@/lib/auth/guards`): admin pages and admin actions call `await requireAdmin()` first, **outside the try**. It redirects by throwing, and `formatError` would otherwise swallow that. `requireUser()` returns `{ session, userId }` or throws.
- Pass Prisma results through `convertToPlainObject()` before handing them to client components.
- Money: Decimal(12,2) in the DB, **strings** in app code (`'19.99'`). Compute with `round2`, display with `formatCurrency`. A new Decimal column needs a `compute` entry in `lib/db/prisma.ts`.
- Cart pricing lives in `features/cart/pricing.ts` (`calcPrice`): free shipping over $100, else $10; tax 15%.
- Pages are async server components, and `params`/`searchParams` are **Promises**.
- Forms: react-hook-form + `zodResolver(schema)`, defaults from `@/config`. Submit through `useTransition` + a server action, and give feedback with `useToast` (`@/hooks/use-toast`). Auth forms use `useActionState`.
- Lists paginate with `PAGE_SIZE` and `components/shared/pagination.tsx`. Filters live in URL search params.
- Style: Prettier — single quotes (also in JSX), semicolons, 2 spaces, trailing commas es5, 80 columns. Tailwind CSS vars and custom utilities (`flex-between`, `flex-center`, `wrapper`, `h1-bold`…) are in `src/assets/styles/globals.css`. Icons come from `lucide-react`.

## Auth
- `lib/auth/config.ts` (used by middleware) defines the protected-path regexes and sets the `sessionCartId` cookie for guest carts.
- `lib/auth/index.ts`: Credentials provider, 30-day JWT sessions, `session.user.{id,role,name}`. On sign-in it merges the guest cart into the user's cart. Types extend in `src/types/next-auth.d.ts`.
- Roles are `'admin' | 'user'`, stored as a string. The seeded admin is `admin@example.com` / `123456`.

## Data model (prisma/schema.prisma)
- Core tables: Product, User, Account, Session, VerificationToken.
- Cart: `items` is a `Json[]` of CartItem, found by `sessionCartId` or `userId`.
- Order: shippingAddress and paymentResult are JSON, plus isPaid/isDelivered flags. OrderItem has a composite PK (orderId + productId).
- Review: creating one updates Product.rating and numReviews.
- All PKs are UUIDs from `gen_random_uuid()`.

## Gotchas
- `ENCRYPTION_KEY` (HMAC key for password hashing, `lib/encrypt.ts`) must be set, or every sign-in fails with NextAuth `error=Configuration`. Changing it invalidates all stored passwords. `.env` has no `STRIPE_WEBHOOK_SECRET`, and the Stripe keys are empty. Never commit `.env`.
- `next start` (production mode) also needs `AUTH_TRUST_HOST=true`, and `NEXTAUTH_URL` must match the port being served. `next dev` trusts localhost automatically.
- Next 16 warns that `middleware.ts` is deprecated in favor of `proxy.ts`. It still works.
- Two lint errors predate the restructure: `hooks/use-toast.ts` (unused `actionTypes`) and `lib/email/purchase-receipt.tsx` (`require('dotenv')`).
- `README.md` is the original course README and documents env var setup.
