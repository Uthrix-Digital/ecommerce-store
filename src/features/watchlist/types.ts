// A saved product as the header drawer shows it
export type WatchlistEntry = {
  id: string;
  name: string;
  slug: string;
  image: string;
  price: string;
  stock: number;
  // A size or colour must be picked on the product page first
  needsOptions: boolean;
};
