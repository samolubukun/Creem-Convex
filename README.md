# Convex CREEM Integration

A drop-in Convex integration for [CREEM](https://creem.io) payment processing — with real-time webhooks, React hooks, and full TypeScript support.

## Features

- **Real-time updates** — Convex reactivity delivers instant payment/subscription status changes
- **React hooks** — `useCreemCheckout`, `usePaymentStatus`, `useSubscriptions`, and more
- **Secure webhooks** — HMAC-SHA256 signature verification via `creem-signature` header
- **Complete payment flow** — checkouts, products, subscriptions, refunds
- **Database schema** — pre-built tables for payment/subscription state
- **TypeScript strict mode** — full type safety matching the CREEM API
- **94%+ test coverage** — comprehensive unit tests

## Installation

```bash
npm install convex-creem
```

> **Peer dependencies:** This package requires `convex@>=1.16.0`. React hooks require `react@>=18.0.0`.

### Setup

1. **Copy Convex functions** to your project:

```bash
cp -r node_modules/convex-creem/convex/* convex/
```

2. **Set environment variables** in the [Convex dashboard](https://dashboard.convex.dev) (Settings → Environment Variables):

```
CREEM_API_KEY=creem_your_api_key_here
CREEM_WEBHOOK_SECRET=your_webhook_secret_here
```

3. **Deploy** your Convex functions:

```bash
npx convex deploy
```

4. **Register your webhook URL** in the [CREEM dashboard](https://creem.io) (Developers → Webhooks):

```
https://your-deployment.convex.site/creem-webhook
```

## Usage

### Client-Side — React Hooks

```tsx
import { useCreemCheckout, usePaymentStatus } from 'convex-creem';

function CheckoutButton() {
  const { createCheckout, isLoading } = useCreemCheckout();

  const handleCheckout = async () => {
    const checkoutUrl = await createCheckout({
      productId: 'prod_123',
      successUrl: 'https://yourapp.com/success',
      cancelUrl: 'https://yourapp.com/cancel',
    });
    window.location.href = checkoutUrl;
  };

  return (
    <button onClick={handleCheckout} disabled={isLoading}>
      {isLoading ? 'Loading...' : 'Buy Now'}
    </button>
  );
}

// Real-time payment status — updates automatically via Convex reactivity
function PaymentStatus({ paymentId }: { paymentId: string }) {
  const payment = usePaymentStatus(paymentId);
  return <div>Status: {payment?.status}</div>;
}
```

### Server-Side — Convex Actions

```typescript
import { action } from './_generated/server';
import { api } from './_generated/api';

export const startCheckout = action(async (ctx) => {
  const checkout = await ctx.runAction(api.checkouts.createCheckout, {
    productId: 'prod_123',
    successUrl: 'https://yourapp.com/success',
    cancelUrl: 'https://yourapp.com/cancel',
  });
  return checkout;
});
```

### Webhook Handler

The webhook endpoint is automatically exposed at:

```
https://your-deployment.convex.site/creem-webhook
```

It verifies the `creem-signature` header using HMAC-SHA256 and processes events for payments, subscriptions, and checkouts.

## How to Verify It Works

### 1. Run the unit tests

```bash
npm test                 # Run all 91 tests
npm run test:coverage    # Run with coverage report (94%+ across all metrics)
```

### 2. End-to-end testing with CREEM test mode

You need a [CREEM test-mode API key](https://docs.creem.io/getting-started/test-mode) and a Convex deployment.

```bash
# 1. Set env vars in Convex dashboard
#    CREEM_API_KEY = your test-mode key
#    CREEM_WEBHOOK_SECRET = your webhook secret

# 2. Start Convex dev server
npx convex dev

# 3. Start the demo app
cd demo && npm install && npm run dev

# 4. Create a test product via the Convex dashboard or CLI
#    Then use the demo app to trigger a checkout

# 5. Verify the webhook fires by checking the Convex dashboard logs
```

### 3. Health check

```bash
curl https://your-deployment.convex.site/creem-webhook/health
# Returns: {"status":"healthy","timestamp":...}
```

## Demo Application

A complete demo app is in `/demo` showing products, payments, subscriptions with real-time updates.

```bash
cd demo
npm install
npm run dev
```

## API Reference

### React Hooks

| Hook | Description |
|------|-------------|
| `useCreemCheckout()` | Create checkout sessions |
| `usePaymentStatus(id)` | Watch payment status (real-time) |
| `usePayment(id)` | Get payment by Convex ID |
| `useUserPayments(userId)` | Get payments by user |
| `usePaymentsByEmail(email)` | Get payments by email |
| `useSubscription(id)` | Get subscription by Convex ID |
| `useUserSubscriptions(userId)` | Get subscriptions by user |
| `useSubscriptionsByEmail(email)` | Get subscriptions by email |
| `useManageSubscription()` | Cancel subscriptions |
| `useProducts(activeOnly?)` | List products |
| `useProduct(id)` | Get product by ID |
| `useCreateProduct()` | Create products |
| `useCreateRefund()` | Create refunds |

### Convex Actions

| Action | Description |
|--------|-------------|
| `checkouts.createCheckout` | Create a CREEM checkout session |
| `checkouts.getCheckout` | Get checkout by ID |
| `products.createProduct` | Create a product |
| `products.getProduct` | Get product by ID |
| `products.listProducts` | List all products |
| `subscriptions.getSubscription` | Get subscription |
| `subscriptions.cancelSubscription` | Cancel subscription |

### Convex Queries

| Query | Description |
|-------|-------------|
| `queries.getPaymentByCreemId` | Lookup payment by CREEM ID |
| `queries.getPaymentsByEmail` | Get payments for an email |
| `queries.getSubscriptionByCreemId` | Lookup subscription by CREEM ID |
| `queries.getSubscriptionsByEmail` | Get subscriptions for an email |
| `queries.getActiveProducts` | List active products |

## Requirements

- Convex `>=1.16.0`
- Node.js `20+`
- TypeScript `5.0+`
- React `>=18.0.0` (for hooks only)

## License

MIT

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.
