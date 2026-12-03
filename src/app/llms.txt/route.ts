import { getCatalogForCrawlers } from '@/features/products/queries';
import { buildLlmsTxt } from '@/lib/llms';
import { textResponse } from '@/lib/llms-response';

// /llms.txt: the store for AI assistants (see lib/llms.ts). Rebuilt at most
// hourly, and at once when an admin changes a product.
export const revalidate = 3600;

export async function GET() {
  return textResponse(buildLlmsTxt(await getCatalogForCrawlers()));
}
