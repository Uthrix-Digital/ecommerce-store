import { redirect } from 'next/navigation';

// Orders now live on the account page
export default function OrdersPage() {
  redirect('/user/profile?tab=orders');
}
