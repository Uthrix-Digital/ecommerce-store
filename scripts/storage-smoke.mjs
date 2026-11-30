// Smoke test for the Neon "uploads" bucket.
// Run: node --env-file=.env scripts/storage-smoke.mjs
import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

const files = new Files({ adapter: neon({ bucket: 'uploads' }) });

const key = 'smoke-test/hello.txt';
const body = `Hello from Prostore via Neon Object Storage! (${new Date().toISOString()})`;

await files.upload(key, body, { contentType: 'text/plain' });
console.log(`Uploaded ${key}`);

const { items } = await files.list({ prefix: 'smoke-test/' });
console.log('Bucket listing (prefix smoke-test/):');
for (const item of items) console.log(`  ${item.key}  ${item.size} bytes`);

const result = await files.download(key);
const text = new TextDecoder().decode(await result.arrayBuffer());
console.log('Contents read back:');
console.log(`  ${text}`);
console.log(text === body ? 'Round-trip OK' : 'MISMATCH');
