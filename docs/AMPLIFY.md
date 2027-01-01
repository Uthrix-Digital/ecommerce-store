# Hosting on AWS Amplify

How to run the store on the **new** AWS Amplify (`aws amplifygen3`), following
[Deploy with AI coding agents](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html).
Classic Amplify Hosting (`amplify.yml`) only supports Next.js 12 to 15, so it can't run this app.

Vercel keeps working unchanged: nothing here switches the live site. Only hosting moves. The database
and uploaded files stay on Neon, and sign-in stays on Better Auth, so **don't add an Amplify backend**
(a `backend` block in `amplify.jsonc`).

| Amplify environment | Neon branch | `DEPLOY_ENV` |
|---|---|---|
| `preview` | `development` | leave unset (search engines stay blocked) |
| `production` | `production` | `production` |

## What is in the repo

- `amplify.jsonc`: app name and build settings. No variables or secrets go in it.
- `NEON_STORAGE_*` variables (`src/lib/storage.ts`): AWS reserves `AWS_ACCESS_KEY_ID`,
  `AWS_SECRET_ACCESS_KEY` and `AWS_REGION`, so Neon storage uses these names on Amplify.
- `DEPLOY_ENV` (`src/lib/metadata.ts`): replaces `VERCEL_ENV` for deciding whether search engines may
  index the site.
- `binaryTargets` in `schema.prisma`: includes the Prisma engine for Amazon Linux.

## 1. Prepare your computer (once)

1. Create an AWS account if needed, and turn on MFA for the root user. For daily work use an IAM user
   with the policy from
   [Give your account permissions](https://docs.aws.amazon.com/amplify/latest/userguide/security_iam_id-based-policy-examples.html#setup-permissions).
2. Install [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
   (latest) and Node.js 24 or later.
3. In PowerShell, in the repo folder:

```powershell
aws amplifygen3 help          # must list "create" and "deploy"
aws login                     # opens the browser
aws sts get-caller-identity   # prints your account id when signed in
```

4. Optional, to let Claude Code run the commands for you: `aws agent-toolkit add-skill --skill-name aws-amplify`,
   then restart Claude Code.

**Region:** use the one closest to the Neon database, because each page makes several database calls.
The region is in the database host name (`ep-….<region>.aws.neon.tech`). Amplify runs server-rendered
apps in `us-east-1`, `us-east-2`, `us-west-2`, `ap-south-1`, `ap-southeast-2`, `ap-northeast-1`,
`eu-west-1`, `eu-west-2` and `eu-north-1`. Singapore (`ap-southeast-1`) isn't on the list: for a Neon
database there, use Mumbai (`ap-south-1`). Set it with `aws configure set region <region>`.

## 2. Create the app

```powershell
aws amplifygen3 create --name kokokids
git restore amplify.jsonc     # only if the command rewrote the file
```

## 3. Set the variables

The build reads the database, so do this **before** the first deploy. Create `.env.amplify` (git ignores
it) with the development values. Names not listed under "Changed" are the same as on Vercel; see
[DEPLOYMENT.md](DEPLOYMENT.md#environment-variables).

| Variable | Value |
|---|---|
| **Changed** | |
| `NEON_STORAGE_ENDPOINT` | the value of `AWS_ENDPOINT_URL_S3` |
| `NEON_STORAGE_REGION` | the value of `AWS_REGION` |
| `NEON_STORAGE_ACCESS_KEY_ID` | the value of `AWS_ACCESS_KEY_ID` |
| `NEON_STORAGE_SECRET_ACCESS_KEY` | the value of `AWS_SECRET_ACCESS_KEY` |
| **Required** | |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon pooled and direct URLs |
| `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY` | same as the Vercel environment using that database |
| `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URL` | the site's address, added in step 4 |
| `RESEND_API_KEY`, `SENDER_EMAIL` | same as Vercel |
| **If used on Vercel** | |
| `GOOGLE_*`, `FACEBOOK_*`, `TEXTLK_*`, `BLOG_DRAFTS_API_KEY`, `NEXT_*_ID`, `NEXT_PUBLIC_APP_*`, `*_SITE_VERIFICATION`, `INDEXNOW_KEY` | same as Vercel |

Don't include any name starting with `AWS_` or `VERCEL`. All names and values of one environment must fit
in 4 KB.

```powershell
aws amplifygen3 var upload .env.amplify   # asks which ones are secrets
aws amplifygen3 var list
```

Mark every password, key, token, secret and database URL as a secret. Never mark a `NEXT_PUBLIC_` name as
one: those are visible in the browser.

## 4. Deploy the preview

```powershell
aws amplifygen3 deploy
```

The output ends with the site's address. Use the stable one (`https://preview-xxxx--kokokids.amplify.app`),
then set it and deploy again so sign-in and email links work:

```powershell
aws amplifygen3 var set BETTER_AUTH_URL https://preview-xxxx--kokokids.amplify.app
aws amplifygen3 var set NEXT_PUBLIC_SERVER_URL https://preview-xxxx--kokokids.amplify.app
aws amplifygen3 deploy
```

Check: home page in both languages, product photos, sign-in, add to bag, a test order, and an image upload
in `/admin/products`. For Google or Facebook sign-in, add `<address>/api/auth/callback/google` (or
`/facebook`) in their consoles. Runtime errors: `aws amplifygen3 logs get`.

If the deploy fails while sending the code, the upload is too slow: the CLI gives up after about 10
seconds, and the code is about 2.4 MB. Deploy from GitHub instead (see "Deploying on every push").

The preview address is public. It uses test data and is hidden from search engines.

## 5. Production, when the preview is right

1. Upload the production values with `--env production`, plus `DEPLOY_ENV=production`.
2. `aws amplifygen3 deploy --env production`, and test it on its `amplify.app` address.
3. `aws amplifygen3 domain add kokokids.lk --env production`, then add the DNS records it shows. This is
   the moment visitors move from Vercel. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_SERVER_URL` to the final
   domain and redeploy just before it.
4. Keep the Vercel project until the new site has run well for a while: pointing DNS back is the rollback.

### Migrations

While Vercel still deploys, it runs the migrations, so leave `RUN_MIGRATIONS` unset on Amplify. When
Vercel is switched off, set `RUN_MIGRATIONS=true` on `production` and, if `preview` deploys only the
`development` branch, on `preview` too. An unmerged migration must never reach a shared database.

### Deploying on every push

Amplify fetches the code from GitHub itself. The first command gives a link to install the Amplify GitHub
App: allow only this repository. Connecting turns on automatic deploys, so run all three together.

```powershell
aws amplifygen3 app edit --git https://github.com/Uthrix-Digital/ecommerce-store --git-branch main
aws amplifygen3 env edit --env production --deploy-on-push disable   # until production is set up
aws amplifygen3 env edit --env preview --git-branch development --deploy-on-push enable --deploy-on-pull-request disable --deploy-on-fork-pull-request disable
```

Connecting doesn't build anything by itself: the first build starts with the next push to a branch that
`preview` tracks.

The last command matters: by default `preview` builds every branch and pull request, which uses up the
build allowance.

## Cost

Plans are flat per AWS account: Basic $0 (5 vCPU-hours including builds, 1 million requests, 100 GB),
Pro $20 and Pro Plus $45 a month. AWS describes Basic as for prototypes and Pro as for a first production
app. Check [current prices](https://aws.amazon.com/amplify/pricing/).

To remove everything: `aws amplifygen3 app delete --app kokokids --yes`. This can't be undone.
