import { Metadata } from 'next';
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
import { getAllCategoriesForAdmin } from '@/features/categories/queries';
import { deleteCategory } from '@/features/categories/actions';
import CategoryTile from '@/features/categories/components/category-tile';
import CategoryActiveToggle from '@/features/categories/components/admin/category-active-toggle';

export const metadata: Metadata = {
  title: 'Categories',
};

const AdminCategoriesPage = async () => {
  await requireAdmin();

  const categories = await getAllCategoriesForAdmin();

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Categories</h1>
          <p className='text-sm text-muted-foreground'>
            The store lists shown categories that have products, by position.
            Their images are the tiles in the home page&apos;s &quot;Shop by
            category&quot;.
          </p>
        </div>
        <Button asChild>
          <Link href='/admin/categories/create'>Add category</Link>
        </Button>
      </div>

      {categories.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[100px]'>IMAGE</TableHead>
              <TableHead>NAME</TableHead>
              <TableHead>SLUG</TableHead>
              <TableHead>PRODUCTS</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  <CategoryTile
                    image={category.icon}
                    sizes='72px'
                    className='w-[72px] rounded-lg'
                  />
                </TableCell>
                <TableCell className='font-medium'>{category.name}</TableCell>
                <TableCell className='text-muted-foreground'>
                  {category.slug}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/admin/products?category=${encodeURIComponent(category.slug)}`}
                    className='hover:underline'
                  >
                    {category._count.products}
                  </Link>
                </TableCell>
                <TableCell>{category.position}</TableCell>
                <TableCell>
                  {!category.isActive ? (
                    <Badge variant='secondary'>Hidden</Badge>
                  ) : category._count.products === 0 ? (
                    <Badge variant='outline'>No products</Badge>
                  ) : (
                    <Badge>Shown</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button asChild variant='outline' size='sm'>
                      <Link href={`/admin/categories/${category.id}`}>
                        Edit
                      </Link>
                    </Button>
                    <CategoryActiveToggle
                      id={category.id}
                      isActive={category.isActive}
                    />
                    <DeleteDialog id={category.id} action={deleteCategory} />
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

export default AdminCategoriesPage;
