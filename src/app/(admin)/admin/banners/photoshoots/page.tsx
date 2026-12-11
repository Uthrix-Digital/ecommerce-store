import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';
import { getAllGalleryPhotos } from '@/features/banners/queries';
import {
  deleteGalleryPhoto,
  setGalleryPhotoActive,
} from '@/features/banners/actions';
import ActiveToggle from '@/features/banners/components/admin/active-toggle';

export const metadata: Metadata = {
  title: 'Photoshoots gallery',
};

const AdminPhotoshootsPage = async () => {
  await requireAdmin();

  const photos = await getAllGalleryPhotos();
  const liveCount = photos.filter((p) => p.isActive).length;

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Photoshoots gallery</h1>
          <p className='text-sm text-muted-foreground'>
            {liveCount === 0
              ? 'No live photos: the home page shows its default "Recent photoshoots".'
              : `${liveCount} live ${liveCount === 1 ? 'photo' : 'photos'} in "Recent photoshoots", 4 per row on desktop.`}
          </p>
        </div>
        <Button
          render={<Link href='/admin/banners/photoshoots/create' />}
          nativeButton={false}
        >
          Add photo
        </Button>
      </div>

      {photos.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[120px]'>PHOTO</TableHead>
              <TableHead>DESCRIPTION</TableHead>
              <TableHead>LINK</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {photos.map((photo) => (
              <TableRow key={photo.id}>
                <TableCell>
                  <div className='relative aspect-square w-[96px] overflow-hidden rounded'>
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      fill
                      sizes='96px'
                      className='object-cover'
                    />
                  </div>
                </TableCell>
                <TableCell className='font-medium'>{photo.alt}</TableCell>
                <TableCell className='max-w-[200px] truncate text-muted-foreground'>
                  {photo.link ?? '—'}
                </TableCell>
                <TableCell>{photo.position}</TableCell>
                <TableCell>
                  {photo.isActive ? (
                    <Badge>Live</Badge>
                  ) : (
                    <Badge variant='secondary'>Hidden</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={
                        <Link href={`/admin/banners/photoshoots/${photo.id}`} />
                      }
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <ActiveToggle
                      id={photo.id}
                      isActive={photo.isActive}
                      action={setGalleryPhotoActive}
                    />
                    <DeleteDialog id={photo.id} action={deleteGalleryPhoto} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default AdminPhotoshootsPage;
