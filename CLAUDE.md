# CLAUDE.md

Prostore — full-stack e-commerce app. Next.js 16 (App Router, RSC) + React 19 + TypeScript (strict) + Prisma 6 on Neon Postgres + NextAuth v5 (beta) + Tailwind 3 / shadcn/ui.

## Commands
- Next 16 needs **Node ≥ 20.9**. The Bash tool's `node` is 18, so run `npm run build` and `npm run dev` from PowerShell, which has Node 24 via nvm.
- `npm run dev` · `npm run build` · `npm run typecheck` · `npm run lint` (`eslint src`) · `npm test` (Jest + ts-jest, tests in `**/__tests__`)
- `npm run db:migrate -- --name <name>` after editing `prisma/schema.prisma` (`postinstall` runs `prisma generate`). `db:status` / `db:deploy` also exist.
- `npm run db:seed` — **wipes** products/users/accounts/sessions, then reseeds from `prisma/seed/sample-data.ts`. `prisma/seed/guard.ts` blocks it on production (`VERCEL_ENV`, `NEON_BRANCH`=production/main).
- `npm run env:pull` writes the Vercel development env into `.env` (Prisma and the seed script read `.env`, not `.env.local`).
- `npx prisma studio` · `npm run email` previews React Email templates on :3001
- Both `package-lock.json` and `bun.lock` exist. Use npm. `bun.lock` is not kept in sync.

## Layout (alias `@/*` → `src/*`)
```
src/
  app/                    routes only: pages, layouts, route handlers
    (storefront)/         / · /product/[slug] · /search · /cart   (header+footer layout)
    (checkout)/           /shipping-address · /payment-method · /place-order · /order/[id]
    (account)/user/       /user/orders · /user/profile
    (auth)/               /sign-in · /sign-up
    admin/                /admin/* (overview, products, orders, users)
    api/                  auth/[...nextauth] · uploadthing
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
- **Payments: cash on delivery only.** There is no payment provider. `PAYMENT_METHODS` (`['CashOnDelivery']`), `DEFAULT_PAYMENT_METHOD` and `paymentMethodLabel()` live in `config/constants.ts` and are fixed in code, not env-backed. Checkout keeps its 3 steps (shipping → payment method → place order). An admin records the cash with "Mark as paid" (`markOrderAsPaid` → `service.updateOrderToPaid`, which decrements stock and emails the receipt), then "Mark as delivered".
- Pages are async server components, and `params`/`searchParams` are **Promises**.
- Forms: react-hook-form + `zodResolver(schema)`, defaults from `@/config`. Submit through `useTransition` + a server action, and give feedback with `useToast` (`@/hooks/use-toast`). Auth forms use `useActionState`.
- Lists paginate with `PAGE_SIZE` and `components/shared/pagination.tsx`. Filters live in URL search params.
- Style: Prettier — single quotes (also in JSX), semicolons, 2 spaces, trailing commas es5, 80 columns. Tailwind CSS vars and custom utilities (`flex-between`, `flex-center`, `wrapper`, `h1-bold`…) are in `src/assets/styles/globals.css`. Icons come from `lucide-react`.

## Auth
- `lib/auth/config.ts` (used by middleware) defines the protected-path regexes and sets the `sessionCartId` cookie for guest carts.
- `lib/auth/index.ts`: Credentials provider, 30-day JWT sessions, `session.user.{id,role,name}`. On sign-in it merges the guest cart into the user's cart. Types extend in `src/types/next-auth.d.ts`.
- Roles are `'admin' | 'user'`, stored as a string. The seeded admin is `admin@example.com` / `12345678` (and `user@example.com` / `12345678`); the sign-in form prefills it only under `next dev`. New passwords need 8–128 characters (Better Auth's default); sign-in has no length rule so older passwords still work.

## Data model (prisma/schema.prisma)
- Core tables: Product, User, Account, Session, Verification. The auth tables use Better Auth's schema (migration in progress, see `docs/AUTH_MIGRATION_PLAN.md`); Auth.js still signs in with `User.password` until the cutover, and each password user also has a `credential` Account row.
- Cart: `items` is a `Json[]` of CartItem, found by `sessionCartId` or `userId`.
- Order: shippingAddress is JSON, plus paymentMethod and isPaid/isDelivered flags. `Order.paymentResult` (JSON) and `User.paymentMethod` are legacy columns kept for older PayPal/Stripe orders: the code no longer writes `paymentResult`, and it treats a saved user method that is no longer offered as unset. OrderItem has a composite PK (orderId + productId).
- Review: creating one updates Product.rating and numReviews.
- All PKs are UUIDs from `gen_random_uuid()`.

## Deployment (full guide: `docs/DEPLOYMENT.md`)
- `main` → Vercel Production → Neon `production` branch. `development` → Vercel Preview (`dev.` domain) → Neon `development` branch. Feature branches → PR into `development`.
- Vercel runs `vercel-build`: `prisma generate`, then `scripts/migrate-on-deploy.mjs` (migrates only for production and the `development` preview, or with `RUN_MIGRATIONS=true`), then `next build`. The build prerenders against the DB, so it needs a reachable database.
- Migrations must work with the code that is currently live (they run before the new code is), so make breaking changes in two steps. CI (`.github/workflows/ci.yml`) fails on schema changes that have no migration.
- `schema.prisma` has `directUrl = DATABASE_URL_UNPOOLED`; migrations need it, and `vercel-build` fails without it wherever migrations run. Database vars use the same names in every Vercel environment: Production → Neon `production`, Preview (all branches) and Development → Neon `development`.

## Gotchas
- `ENCRYPTION_KEY` (HMAC key for password hashing, `lib/encrypt.ts`) must be set, or every sign-in fails with NextAuth `error=Configuration`. Changing it invalidates all stored passwords. Never commit `.env`.
- `next start` (production mode) also needs `AUTH_TRUST_HOST=true`, and `NEXTAUTH_URL` must match the port being served. `next dev` trusts localhost automatically.
- Next 16 warns that `middleware.ts` is deprecated in favor of `proxy.ts`. It still works.
- Lint is clean; CI enforces it, so keep it that way.
- `README.md` is the original course README and documents env var setup.
