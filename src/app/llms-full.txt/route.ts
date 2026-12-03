import { getCatalogForCrawlers } from '@/features/products/queries';
import { buildLlmsFullTxt } from '@/lib/llms';
import { textResponse } from '@/lib/llms-response';

// /llms-full.txt: every product, for AI assistants (see lib/llms.ts)
export const revalidate = 3600;

export async function GET() {
  return textResponse(buildLlmsFullTxt(await getCatalogForCrawlers()));
}
