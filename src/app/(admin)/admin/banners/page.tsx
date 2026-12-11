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
import { getAllHeroSlides } from '@/features/banners/queries';
import {
  deleteHeroSlide,
  setHeroSlideActive,
} from '@/features/banners/actions';
import { HERO_AUTOPLAY_MS } from '@/features/banners/constants';
import ActiveToggle from '@/features/banners/components/admin/active-toggle';

export const metadata: Metadata = {
  title: 'Main banners',
};

const AdminBannersPage = async () => {
  await requireAdmin();

  const slides = await getAllHeroSlides();
  const liveCount = slides.filter((s) => s.isActive).length;

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Main banners</h1>
          <p className='text-sm text-muted-foreground'>
            {liveCount === 0
              ? 'No live slides: the home page shows its default hero.'
              : `${liveCount} live ${liveCount === 1 ? 'slide' : 'slides'}, changing every ${HERO_AUTOPLAY_MS / 1000} seconds.`}
          </p>
        </div>
        <Button
          render={<Link href='/admin/banners/create' />}
          nativeButton={false}
        >
          Add slide
        </Button>
      </div>

      {slides.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[220px]'>IMAGE</TableHead>
              <TableHead>TITLE</TableHead>
              <TableHead>LINK</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slides.map((slide) => (
              <TableRow key={slide.id}>
                <TableCell>
                  <div className='relative aspect-[1920/600] w-[200px] overflow-hidden rounded'>
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      sizes='200px'
                      className='object-cover'
                    />
                  </div>
                </TableCell>
                <TableCell className='font-medium'>{slide.title}</TableCell>
                <TableCell className='max-w-[200px] truncate text-muted-foreground'>
                  {slide.link ?? '—'}
                </TableCell>
                <TableCell>{slide.position}</TableCell>
                <TableCell>
                  {slide.isActive ? (
                    <Badge>Live</Badge>
                  ) : (
                    <Badge variant='secondary'>Hidden</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={<Link href={`/admin/banners/${slide.id}`} />}
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <ActiveToggle
                      id={slide.id}
                      isActive={slide.isActive}
                      action={setHeroSlideActive}
                    />
                    <DeleteDialog id={slide.id} action={deleteHeroSlide} />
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

export default AdminBannersPage;
