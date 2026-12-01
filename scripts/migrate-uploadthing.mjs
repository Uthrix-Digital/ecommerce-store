// Copies UploadThing images (utfs.io / *.ufs.sh) into the Neon "uploads"
// bucket and rewrites Product.images, Product.banner and OrderItem.image to
// the app's /api/files/<key> URLs.
//
// Buckets branch with the database, so run it once per Neon branch, with the
// .env (DATABASE_URL + AWS_*) of that branch:
//
//   node --env-file=.env scripts/migrate-uploadthing.mjs           # dry run
//   node --env-file=.env scripts/migrate-uploadthing.mjs --apply   # migrate
//
// Safe to re-run: only URLs still pointing at UploadThing are touched.
import { neon as postgres } from '@neondatabase/serverless';
import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

const apply = process.argv.includes('--apply');
const UT_URL = /^https:\/\/(utfs\.io|[a-z0-9-]+\.ufs\.sh)\//i;
const TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

for (const name of [
  'DATABASE_URL',
  'AWS_ACCESS_KEY_ID',
  'AWS_ENDPOINT_URL_S3',
]) {
  if (!process.env[name]) throw new Error(`${name} is not set`);
}

const sql = postgres(process.env.DATABASE_URL);
const files = new Files({ adapter: neon({ bucket: 'uploads' }) });

const rows = await sql`
  select u as url from "Product", unnest(images) u
  union select banner from "Product" where banner is not null
  union select image from "OrderItem"`;
const urls = [...new Set(rows.map((r) => r.url))].filter((u) => UT_URL.test(u));

console.log(`Neon branch: ${process.env.NEON_BRANCH ?? '(unknown)'}`);
console.log(`UploadThing URLs found: ${urls.length}`);
if (!apply) {
  for (const url of urls) console.log(`  ${url}`);
  console.log('Dry run. Re-run with --apply to migrate.');
  process.exit(0);
}

const mapping = new Map();
let failed = 0;
for (const url of urls) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = (res.headers.get('content-type') ?? '').split(';')[0].trim();
    const ext = TYPES[type];
    if (!ext) throw new Error(`unsupported content type "${type}"`);

    const key = `products/${crypto.randomUUID()}.${ext}`;
    await files.upload(key, new Uint8Array(await res.arrayBuffer()), {
      contentType: type,
      cacheControl: 'public, max-age=31536000, immutable',
    });
    mapping.set(url, `/api/files/${key}`);
    console.log(`  copied ${url} -> /api/files/${key}`);
  } catch (error) {
    failed++;
    console.error(`  FAILED ${url}: ${error.message}`);
  }
}

// One transaction for all row updates, so a failure leaves no half-rewritten
// data. Objects already uploaded for a failed run are just unused.
const queries = [];
for (const [from, to] of mapping) {
  queries.push(
    sql`update "Product" set images = array_replace(images, ${from}, ${to})
        where ${from} = any(images)`,
    sql`update "Product" set banner = ${to} where banner = ${from}`,
    sql`update "OrderItem" set image = ${to} where image = ${from}`
  );
}
if (queries.length) await sql.transaction(queries);

console.log(`Migrated ${mapping.size} file(s), ${failed} failed.`);
if (failed) process.exitCode = 1;
