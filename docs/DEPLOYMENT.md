# Deployment

Two long-lived environments on Vercel, each with its own Neon database branch.

| | Production | Development (staging) | Local |
|---|---|---|---|
| Git branch | `main` | `development` | `feature/*` |
| Vercel environment | Production | Preview (variables scoped to `development`) | – |
| URL | `yourstore.com` | `dev.yourstore.com`, protected | `localhost:3000` |
| Neon branch | `production` (root) | `development` (child of production) | `development` |
| Payments | Stripe live, PayPal live | Stripe test, PayPal sandbox | test / sandbox |
| Data | real customers | seeded sample data | seeded sample data |

## Git flow

```
feature/xyz ──PR──▶ development ──release PR──▶ main
                         │                        │
                  deploys to dev            deploys to prod
                  migrates dev DB           migrates prod DB

hotfix/xyz (from main) ──PR──▶ main, then merge main back into development
```

- `main` and `development` are protected: changes only go in by pull request, after **CI** (typecheck, lint,
  tests, migration check) and the **Vercel** deployment check pass.
- `main` only takes PRs from `development` or `hotfix/*`.

## What happens on deploy

Vercel runs `npm run vercel-build`:

1. `prisma generate`
2. `scripts/migrate-on-deploy.mjs`, which runs `prisma migrate deploy` **only** for:
   - Production deployments (production database)
   - Preview deployments of the `development` branch (development database)
   - Any build with `RUN_MIGRATIONS=true`, for when the Neon integration gives each preview its own branch

   Previews of feature branches skip migrations because they share the development database, and
   unmerged migrations must not reach it. A feature preview that needs a new migration will error until
   the migration is merged into `development` (or until per-preview Neon branches are enabled).
3. `next build`. The build prerenders pages against the database, so each environment needs working
   `DATABASE_URL` and `DATABASE_URL_UNPOOLED` values.

## Local development

```powershell
npm run env:pull      # writes development values from Vercel into .env
npm run db:status     # check which migrations are applied
npm run dev
```

`.env` must point at the **development** Neon branch (`NEON_BRANCH=development`). Production database
credentials never live on a laptop. Use the Neon console to inspect production.

### Changing the schema

```powershell
git switch development; git pull; git switch -c feature/wishlist
# edit prisma/schema.prisma
npm run db:migrate -- --name add_wishlist   # creates + applies the migration on the dev DB
```

Rules:
- Only create migrations with `prisma migrate dev`. Never edit one after it has been merged.
- Migrations run *before* the new code goes live, while the old code is still serving traffic. Every
  migration must work with the code currently deployed, so make breaking changes in two steps:
  1. Add the new column or table and ship code that uses it.
  2. Remove the old column in a later release.
- CI fails if `schema.prisma` has changes without a migration.

### Seeding

`npm run db:seed` **wipes** products, users, accounts and sessions. It refuses to run when
`VERCEL_ENV=production`, when `NEON_BRANCH` is `production` or `main`, or when `DATABASE_URL` contains
`PRODUCTION_DB_HOST`. Only seed the development branch.

## Environment variables

See `.env.example`. These must have **different values** in Production and Preview:

- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_BRANCH`: from the Neon integration, one branch per environment
- `NEXTAUTH_SECRET`, `ENCRYPTION_KEY`. Never change `ENCRYPTION_KEY` in production: it invalidates every password.
- `NEXTAUTH_URL`, `NEXTAUTH_URL_INTERNAL`, `NEXT_PUBLIC_SERVER_URL`
- `STRIPE_*`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` (live vs test, with one webhook per environment)
- `PAYPAL_API_URL`, `PAYPAL_CLIENT_ID`, `PAYPAL_APP_SECRET` (live vs sandbox)
- `UPLOADTHING_*` (one app per environment)

Both environments need `AUTH_TRUST_HOST=true`.

## One-time setup (dashboards)

**Neon**
1. Rename the root branch to `production` and set it as the default. Turn on point-in-time restore.
2. Create a `development` branch from `production`, then wipe and seed it with sample data rather than
   keeping real customer data in it.

**Vercel**
1. Settings → Git: production branch is `main`.
2. Neon integration: turn off automatic branch-per-preview (or set its parent to `development` and add
   `RUN_MIGRATIONS=true` to Preview).
3. Environment Variables: Production gets the production values. Preview gets the development values,
   scoped to the `development` branch.
4. Domains: assign `dev.yourstore.com` to the `development` branch. Turn on Deployment Protection for
   previews.

**GitHub**: add branch protection for `main` and `development`, requiring the `CI` and Vercel checks.

**Stripe / PayPal**: add a webhook endpoint for each environment, and keep live keys in Production only.

## Rollback

- Code: Vercel → Deployments → Instant Rollback to the previous production deployment.
- Data: in Neon, restore the `production` branch to a point in time just before the bad migration
  (or create a branch at that time and compare first).
