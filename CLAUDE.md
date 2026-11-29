# CLAUDE.md

Prostore — full-stack e-commerce app. Next.js 16 (App Router, RSC) + React 19 + TypeScript (strict) + Prisma 6 on Neon Postgres + NextAuth v5 (beta) + Tailwind 3 / shadcn/ui.

## Commands
- `npm run dev` / `npm run build` / `npm run lint` / `npm test` (Jest + ts-jest, tests in `tests/`)
- `npx prisma migrate dev --name <name>` after editing `prisma/schema.prisma` (`postinstall` runs `prisma generate`)
- `npx tsx ./db/seed` — **wipes** products/users/accounts/sessions, then reseeds from `db/sample-data.ts`
- `npx prisma studio`; `npm run email` previews React Email templates on :3001
- Both `package-lock.json` and `bun.lock` exist; use npm unless told otherwise.

## Layout (path alias `@/*` → repo root)
- `app/(root)/` storefront: home, `product/[slug]`, `search`, `cart`, checkout flow `shipping-address → payment-method → place-order → order/[id]` (PayPal/Stripe/COD)
- `app/(auth)/` sign-in, sign-up · `app/user/` profile, orders · `app/admin/` overview, products, orders, users
- `app/api/`: `auth/[...nextauth]`, `uploadthing` (image uploads, `utfs.io` whitelisted in `next.config.ts`), `webhooks/stripe` (`charge.succeeded` → `updateOrderToPaid`)
- `lib/actions/*.actions.ts` — **all data access/mutations** as `'use server'` functions (product, cart, order, user, review)
- `lib/validators.ts` — Zod schemas (single source of truth); `types/index.ts` derives types via `z.infer`
- `lib/constants/index.ts` — env-backed constants + form default values (PAGE_SIZE, PAYMENT_METHODS, USER_ROLES…)
- `lib/utils.ts` — `cn`, `convertToPlainObject`, `formatError`, `round2`, `formatCurrency`, `formatId`, `formatDateTime`, `formUrlQuery`
- `lib/paypal.ts`, `lib/encrypt.ts` (HMAC-SHA256 password hash using `ENCRYPTION_KEY`, Edge-compatible), `lib/auth-guard.ts` (`requireAdmin()`)
- `db/prisma.ts` — Prisma client with Neon adapter + `$extends` that converts Decimal fields to strings
- `components/ui/` shadcn primitives (add via shadcn CLI, don't hand-edit heavily) · `components/shared/` app components · `components/admin/`
- `email/` Resend + React Email (`sendPurchaseReceipt`)

## Conventions (follow these when adding features)
- **Server action shape**: `try { schema.parse(data); prisma...; revalidatePath(...); return { success: true, message } } catch (e) { return { success: false, message: formatError(e) } }`.
- Return Prisma results through `convertToPlainObject()` before passing to client components.
- Money: Decimal(12,2) in DB, **strings** in app code (`price: '19.99'`); compute with `round2`, display with `formatCurrency`. New Decimal columns need a matching `compute` entry in `db/prisma.ts`.
- Cart pricing (`calcPrice` in `cart.actions.ts`): free shipping over $100 else $10, tax 15%.
- Pages are async server components; `params`/`searchParams` are **Promises** (`await props.searchParams`). Interactive bits go in sibling `'use client'` files (e.g. `cart-table.tsx`, `*-form.tsx`).
- Forms: react-hook-form + `zodResolver(schema)`, defaults from `lib/constants`; submit via `useTransition` + server action, feedback via `useToast` (`hooks/use-toast.ts`). Auth forms use `useActionState`.
- Lists use `PAGE_SIZE` pagination + `components/shared/pagination.tsx`; filters live in URL search params.
- Admin pages and admin server actions call `await requireAdmin()` at the top.
- Style: Prettier — single quotes, JSX single quotes, semicolons, 2 spaces, trailing commas es5, 80 cols. Tailwind with CSS vars in `assets/styles/globals.css` (custom utilities like `flex-between`, `wrapper`, `h2-bold` are defined there). Icons: `lucide-react`.

## Auth
- `auth.config.ts` (Edge-safe, used by `middleware.ts`): protected path regexes + sets `sessionCartId` cookie for guest carts.
- `auth.ts`: Credentials provider, JWT sessions (30d), `session.user.{id,role,name}`; on sign-in merges guest session cart into user cart. Types extended in `types/next-auth.d.ts`.
- Roles: `'admin' | 'user'` stored as string on `User.role`. Seeded admin: `admin@example.com` / `123456`.

## Data model (prisma/schema.prisma)
Product, User, Account, Session, VerificationToken, Cart (items = `Json[]` of CartItem, keyed by `sessionCartId`/`userId`), Order (+ shippingAddress/paymentResult JSON, isPaid/isDelivered), OrderItem (composite PK orderId+productId), Review (updates Product.rating/numReviews). UUID PKs via `gen_random_uuid()`.

## Gotchas
- Every exported function in a `'use server'` file is a public endpoint. Admin-only actions must call `await requireAdmin()` as their **first line, outside the `try`** (it throws a redirect, which `formatError` would otherwise swallow). Existing guarded ones: product create/update/delete, `getAllUsers`/`deleteUser`/`updateUser`, `getOrderSummary`/`getAllOrders`/`deleteOrder`/`updateOrderToPaidCOD`/`deliverOrder`.
- `updateOrderToPaid` in `order.actions.ts` is exported (the Stripe webhook imports it), so it is callable by any client and is unguarded.
- `.env` lacks `ENCRYPTION_KEY` and `STRIPE_WEBHOOK_SECRET` though code reads them. Never commit `.env`.
- `README.md` is the original course README (Traversy) — env var setup docs are there.
