import 'dotenv/config';
import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import { Order } from '@/features/orders/types';
import { siteConfig } from '@/config/site';
import { formatCurrency } from '@/lib/utils';
// Sample order for `npm run email` previews only.
PurchaseReceiptEmail.PreviewProps = {
  order: {
    id: crypto.randomUUID(),
    userId: '123',
    user: {
      name: 'John Doe',
      email: 'test@test.com',
    },
    paymentMethod: 'CashOnDelivery',
    paymentSlip: null,
    slipSentOnWhatsApp: false,
    shippingAddress: {
      fullName: 'John Doe',
      streetAddress: '12 Galle Road',
      city: 'Colombo',
      postalCode: '00300',
      country: 'Sri Lanka',
    },
    createdAt: new Date(),
    totalPrice: '4927.50',
    taxPrice: '577.50',
    shippingPrice: '500.00',
    itemsPrice: '3850.00',
    orderitems: [
      {
        name: 'Felt Cot Mobile',
        productId: '1',
        slug: 'felt-cot-mobile',
        qty: 1,
        image: '/images/products/placeholder.png',
        price: '2850.00',
      },
      {
        name: 'Felt Finger Puppets – 3 Animal Pack',
        productId: '2',
        slug: 'felt-finger-puppets-3-pack',
        qty: 2,
        image: '/images/products/placeholder.png',
        price: '500.00',
      },
    ],
    status: 'DELIVERED',
    cancelledAt: null,
    deliveredAt: new Date(),
    paidAt: new Date(),
  },
} satisfies OrderInformationProps;

const dateFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });

type OrderInformationProps = {
  order: Order;
};

export default function PurchaseReceiptEmail({ order }: OrderInformationProps) {
  return (
    <Html>
      <Preview>View order receipt</Preview>
      <Tailwind>
        <Head />
        <Body className='font-sans bg-white'>
          <Container className='max-w-xl'>
            <Heading>Purchase Receipt</Heading>
            <Section>
              <Row>
                <Column>
                  <Text className='mb-0 mr-4 text-gray-500 whitespace-nowrap text-nowrap'>
                    Order ID
                  </Text>
                  <Text className='mt-0 mr-4'>{order.id.toString()}</Text>
                </Column>
                <Column>
                  <Text className='mb-0 mr-4 text-gray-500 whitespace-nowrap text-nowrap'>
                    Purchase Date
                  </Text>
                  <Text className='mt-0 mr-4'>
                    {dateFormatter.format(order.createdAt)}
                  </Text>
                </Column>
                <Column>
                  <Text className='mb-0 mr-4 text-gray-500 whitespace-nowrap text-nowrap'>
                    Price Paid
                  </Text>
                  <Text className='mt-0 mr-4'>
                    {formatCurrency(order.totalPrice)}
                  </Text>
                </Column>
              </Row>
            </Section>
            <Section className='border border-solid border-gray-500 rounded-lg p-4 md:p-6 my-4'>
              {order.orderitems.map((item) => (
                <Row key={item.productId} className='mt-8'>
                  <Column className='w-20'>
                    <Img
                      width='80'
                      alt={item.name}
                      className='rounded'
                      src={
                        item.image.startsWith('/')
                          ? `${siteConfig.url}${item.image}`
                          : item.image
                      }
                    />
                  </Column>
                  <Column className='align-top'>
                    {item.name} x {item.qty}
                  </Column>
                  <Column align='right' className='align-top'>
                    {formatCurrency(item.price)}
                  </Column>
                </Row>
              ))}
              {[
                { name: 'Items', price: order.itemsPrice },
                // No tax is charged now; only older orders carry one
                ...(Number(order.taxPrice) > 0
                  ? [{ name: 'Tax', price: order.taxPrice }]
                  : []),
                { name: 'Shipping', price: order.shippingPrice },
                { name: 'Total', price: order.totalPrice },
              ].map(({ name, price }) => (
                <Row key={name} className='py-1'>
                  <Column align='right'>{name}: </Column>
                  <Column align='right' width={70} className='align-top'>
                    <Text className='m-0'>{formatCurrency(price)}</Text>
                  </Column>
                </Row>
              ))}
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
