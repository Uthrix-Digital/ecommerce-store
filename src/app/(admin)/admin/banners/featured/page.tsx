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
import { getAllFeaturedBanners } from '@/features/banners/queries';
import {
  deleteFeaturedBanner,
  setFeaturedBannerActive,
} from '@/features/banners/actions';
import ActiveToggle from '@/features/banners/components/admin/active-toggle';

export const metadata: Metadata = {
  title: 'Featured banners',
};

const AdminFeaturedBannersPage = async () => {
  await requireAdmin();

  const banners = await getAllFeaturedBanners();
  const liveCount = banners.filter((b) => b.isActive).length;

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Featured banners</h1>
          <p className='text-sm text-muted-foreground'>
            {liveCount === 0
              ? 'No live banners: the home page shows its default two.'
              : `${liveCount} live ${liveCount === 1 ? 'banner' : 'banners'} under "Top picks", two per row on desktop.`}
          </p>
        </div>
        <Button
          render={<Link href='/admin/banners/featured/create' />}
          nativeButton={false}
        >
          Add banner
        </Button>
      </div>

      {banners.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[180px]'>IMAGE</TableHead>
              <TableHead>TITLE</TableHead>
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
                  <div className='relative aspect-[1180/676] w-[160px] overflow-hidden rounded'>
                    <Image
                      src={banner.image}
                      alt={banner.title}
                      fill
                      sizes='160px'
                      className='object-cover'
                    />
                  </div>
                </TableCell>
                <TableCell className='font-medium'>{banner.title}</TableCell>
                <TableCell className='max-w-[200px] truncate text-muted-foreground'>
                  {banner.link ?? '—'}
                </TableCell>
                <TableCell>{banner.position}</TableCell>
                <TableCell>
                  {banner.isActive ? (
                    <Badge>Live</Badge>
                  ) : (
                    <Badge variant='secondary'>Hidden</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={
                        <Link href={`/admin/banners/featured/${banner.id}`} />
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
                      action={setFeaturedBannerActive}
                    />
                    <DeleteDialog
                      id={banner.id}
                      action={deleteFeaturedBanner}
                    />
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

export default AdminFeaturedBannersPage;
