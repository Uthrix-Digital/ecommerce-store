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
import { getAllSideBanners } from '@/features/banners/queries';
import {
  deleteSideBanner,
  setSideBannerActive,
} from '@/features/banners/actions';
import ActiveToggle from '@/features/banners/components/admin/active-toggle';
import { SIDE_BANNER_SIDE_LABELS } from '@/features/banners/constants';

export const metadata: Metadata = {
  title: 'Side cards',
};

const AdminSideBannersPage = async () => {
  await requireAdmin();

  const banners = await getAllSideBanners();
  // The first live card on each side is the one on the home page (the list
  // is ordered by side, then position)
  const shownIds = new Set(
    (['LEFT', 'RIGHT'] as const)
      .map((side) => banners.find((b) => b.side === side && b.isActive)?.id)
      .filter(Boolean)
  );

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Side cards</h1>
          <p className='text-sm text-muted-foreground'>
            Tall cards in the empty space left and right of the home hero, on
            screens 1680px and wider. One card per side shows; with none live
            the home page looks as it does now.
          </p>
        </div>
        <Button
          render={<Link href='/admin/banners/side/create' />}
          nativeButton={false}
        >
          Add side card
        </Button>
      </div>

      {banners.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[80px]'>IMAGE</TableHead>
              <TableHead>SIDE</TableHead>
              <TableHead>DESCRIPTION</TableHead>
              <TableHead>LINK</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {banners.map((banner) => (
              <TableRow key={banner.id}>
                <TableCell>
                  <div className='relative aspect-[560/1040] w-[56px] overflow-hidden rounded'>
                    <Image
                      src={banner.image}
                      alt={banner.alt}
                      fill
                      sizes='56px'
                      className='object-cover'
                    />
                  </div>
                </TableCell>
                <TableCell>{SIDE_BANNER_SIDE_LABELS[banner.side]}</TableCell>
                <TableCell className='font-medium'>{banner.alt}</TableCell>
                <TableCell className='max-w-[200px] truncate text-muted-foreground'>
                  {banner.link ?? '—'}
                </TableCell>
                <TableCell>{banner.position}</TableCell>
                <TableCell>
                  {shownIds.has(banner.id) ? (
                    <Badge>Live</Badge>
                  ) : banner.isActive ? (
                    <Badge variant='outline'>Waiting</Badge>
                  ) : (
                    <Badge variant='secondary'>Hidden</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={
                        <Link href={`/admin/banners/side/${banner.id}`} />
                      }
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <ActiveToggle
                      id={banner.id}
                      isActive={banner.isActive}
                      action={setSideBannerActive}
                    />
                    <DeleteDialog id={banner.id} action={deleteSideBanner} />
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

export default AdminSideBannersPage;
