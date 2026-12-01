import { FilesError } from 'files-sdk';
import { files, IMMUTABLE_CACHE, isPublicKey } from '@/lib/storage';

// Serves public files (product images) from the private Neon bucket.
// Product.images, Product.banner and OrderItem.image hold /api/files/<key>.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const key = (await params).key.join('/');

  if (!isPublicKey(key)) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const file = await files.download(key);

    return new Response(file.stream(), {
      headers: {
        'Content-Type': file.contentType,
        'Content-Length': String(file.size),
        'Cache-Control': IMMUTABLE_CACHE,
        'X-Content-Type-Options': 'nosniff',
        ...(file.etag ? { ETag: file.etag } : {}),
      },
    });
  } catch (error) {
    if (error instanceof FilesError && error.code === 'NotFound') {
      return new Response('Not found', { status: 404 });
    }
    console.error(`Failed to read ${key} from object storage`, error);
    return new Response('Storage error', { status: 502 });
  }
}
