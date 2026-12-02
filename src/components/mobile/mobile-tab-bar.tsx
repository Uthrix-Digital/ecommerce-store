import CategoryDrawer from '@/components/layout/header/category-drawer';
import { getHeaderBag } from '@/components/layout/header-bag';
import MobileTabBarNav, {
  CategoriesTabButton,
} from '@/components/mobile/mobile-tab-bar-nav';
import { getSession } from '@/lib/auth/guards';

// Bottom tab bar for phones (hidden from md up). Mounted by the storefront and
// account layouts; the page wrapper adds `pb-tabbar md:pb-0` so content
// never hides behind it.
const MobileTabBar = async () => {
  const [session, bag] = await Promise.all([getSession(), getHeaderBag()]);
  const bagCount = bag?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;

  return (
    <MobileTabBarNav
      bagCount={bagCount}
      signedIn={!!session}
      categories={<CategoryDrawer trigger={<CategoriesTabButton />} />}
    />
  );
};

export default MobileTabBar;
