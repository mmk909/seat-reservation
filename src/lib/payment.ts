// Mock payment provider — simulates a payment gateway like Stripe

function randomDelay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export interface PaymentIntent {
  id: string;
  status: 'succeeded' | 'failed';
  amount: number;
  currency: string;
}

export async function createPaymentIntent(amount: number): Promise<PaymentIntent> {
  await randomDelay(300 + Math.random() * 400);
  return {
    id: `pi_mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    status: 'succeeded',
    amount,
    currency: 'usd',
  };
}

export async function confirmPayment(intentId: string): Promise<PaymentIntent> {
  await randomDelay(200 + Math.random() * 300);

  const shouldSucceed = Math.random() > 0.05;
  return {
    id: intentId,
    status: shouldSucceed ? 'succeeded' : 'failed',
    amount: 2500,
    currency: 'usd',
  };
}
