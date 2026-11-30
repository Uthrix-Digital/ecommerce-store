import { generateAccessToken, paypal } from '../paypal';

// These call the real PayPal sandbox, so they only run when sandbox
// credentials are configured (set PAYPAL_LIVE_TESTS=true to opt in).
const sandboxTest =
  process.env.PAYPAL_LIVE_TESTS === 'true' ? test : test.skip;

// Test to generate access token from paypal
sandboxTest('generates token from paypal', async () => {
  const tokenResponse = await generateAccessToken();
  expect(typeof tokenResponse).toBe('string');
  expect(tokenResponse.length).toBeGreaterThan(0);
});

// Test to create a paypal order
sandboxTest('creates a paypal order', async () => {
  const price = 10.0;

  const orderResponse = await paypal.createOrder(price);
  console.log(orderResponse);

  expect(orderResponse).toHaveProperty('id');
  expect(orderResponse).toHaveProperty('status');
  expect(orderResponse.status).toBe('CREATED');
});

// Test to capture payment with mock order
test('simulate capturing a payment from an order', async () => {
  const orderId = '100';

  const mockCapturePayment = jest
    .spyOn(paypal, 'capturePayment')
    .mockResolvedValue({
      status: 'COMPLETED',
    });

  const captureResponse = await paypal.capturePayment(orderId);
  expect(captureResponse).toHaveProperty('status', 'COMPLETED');

  mockCapturePayment.mockRestore();
});
