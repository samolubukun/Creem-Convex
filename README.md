
# Convex CREEM Integration

A full TypeScript (strict mode) Convex integration for [CREEM](https://creem.io) payment processing — webhooks, real-time updates, and React hooks included.

## Features

- **Full TypeScript** — Strict mode, zero `any` leaks in source
- **Real-time Payment Updates** — Convex reactivity for instant status changes
- **React Hooks** — Drop-in hooks for checkout, payments, subscriptions
- **Secure Webhooks** — HMAC-SHA256 signature verification with timestamp tolerance
- **Complete Payment Flow** — Checkouts, products, subscriptions, refunds
- **Database Schema** — Pre-configured Convex schema with indexes
- **Well Tested** — 211 tests, >99% line coverage

## How to Use This

This is a **Convex project template** — clone it and build on top of it, or copy the parts you need into your existing Convex app.

### Option 1: Clone and Use as a Starter

```bash
git clone https://github.com/samolubukun/Creem-Convex.git
cd Creem-Convex
npm install
```

### Option 2: Copy Into Existing Convex Project

Copy these folders into your project:

- `convex/` — All backend functions (mutations, queries, actions, webhooks, schema)
- `src/react-hooks.tsx` — React hooks for your frontend

---

## Setup

### 1. Install Dependencies

```bash
npm install convex
```

### 2. Configure Environment Variables

In your [Convex dashboard](https://dashboard.convex.dev), add:

| Variable | Description |
|---|---|
| `CREEM_API_KEY` | Your CREEM API key |
| `CREEM_WEBHOOK_SECRET` | Your CREEM webhook signing secret |

### 3. Start Convex

```bash
npx convex dev
```

### 4. Set Up Webhooks

Add your Convex HTTP endpoint to your CREEM webhook settings:

```
https://your-deployment.convex.site/creem-webhook
```

A health check endpoint is also available at:

```
https://your-deployment.convex.site/creem-webhook/health
```

---

## Usage

### React Hooks (Frontend)

```tsx
import {
  useCreemCheckout,
  usePaymentStatus,
  useProducts,
  useUserSubscriptions,
} from './react-hooks';

// Create a checkout
function BuyButton({ productId }: { productId: string }) {
  const { createCheckout, isLoading } = useCreemCheckout();

  const handleClick = async () => {
    const result = await createCheckout({
      productId,
      successUrl: window.location.origin + '/success',
      cancelUrl: window.location.origin + '/cancel',
    });
    if (result?.checkoutUrl) {
      window.location.href = result.checkoutUrl;
    }
  };

  return <button onClick={handleClick} disabled={isLoading}>Buy Now</button>;
}

// Show payment status (updates in real-time)
function PaymentStatus({ paymentId }: { paymentId: string }) {
  const payment = usePaymentStatus(paymentId);
  return <div>Status: {payment?.status ?? 'Loading...'}</div>;
}

// List products
function ProductList() {
  const products = useProducts();
  return (
    <ul>
      {products?.map(p => <li key={p._id}>{p.name} — ${p.price / 100}</li>)}
    </ul>
  );
}
```

### Convex Actions (Backend)

```typescript
// In your own convex function:
import { action } from './_generated/server';
import { api } from './_generated/api';

export const startCheckout = action({
  args: { productId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.runAction(api.checkouts.createCheckout, {
      productId: args.productId,
      successUrl: 'https://yourapp.com/success',
      cancelUrl: 'https://yourapp.com/cancel',
    });
  },
});
```

### Webhook Events Handled

The webhook handler at `convex/http.ts` automatically processes these CREEM events:

| Event | What It Does |
|---|---|
| `checkout.completed` | Updates checkout status, stores payment record |
| `subscription.active` | Creates/updates subscription |
| `subscription.paid` | Updates subscription after payment |
| `subscription.update` | Updates subscription details |
| `subscription.canceled` | Marks subscription as canceled |
| `subscription.scheduled_cancel` | Marks subscription for period-end cancellation |
| `subscription.past_due` | Marks subscription as past due |
| `subscription.expired` | Marks subscription as expired |
| `subscription.trialing` | Marks subscription as trialing |
| `subscription.paused` | Marks subscription as paused |
| `refund.created` | Stores refund and updates payment status |
| `dispute.created` | Logs dispute event |

All events are logged in the `webhookEvents` table with idempotency protection.

---

## Project Structure

```
convex/                     # Convex backend
├── schema.ts               # Database schema (products, payments, subscriptions, etc.)
├── mutations.ts            # All database mutations
├── queries.ts              # All database queries
├── checkouts.ts            # Checkout & payment actions (CREEM API calls)
├── products.ts             # Product management actions
├── subscriptions.ts        # Subscription management actions
├── webhooks.ts             # Webhook event processor
├── webhookUtils.ts         # Signature verification utilities
├── webhookVerify.ts        # Verification action
├── http.ts                 # HTTP router (webhook endpoint)
├── creemClient.ts          # CREEM API HTTP client
├── creemTypes.ts           # All TypeScript types
├── syncProducts.ts         # Sync products from CREEM API
└── _generated/             # Convex auto-generated files

src/
├── index.ts                # Package exports
└── react-hooks.tsx         # React hooks for frontend

tests/                      # Jest test suite (211 tests)
demo/                       # Demo React app
```

## Available React Hooks

| Hook | Purpose |
|---|---|
| `useCreemCheckout()` | Create checkout sessions |
| `usePaymentStatus(id)` | Watch a payment (real-time) |
| `usePayment(creemId)` | Get payment by CREEM ID |
| `useUserPayments(userId)` | List user's payments |
| `usePaymentsByEmail(email)` | List payments by email |
| `useSubscription(creemId)` | Get subscription by CREEM ID |
| `useUserSubscriptions(userId)` | List user's subscriptions |
| `useSubscriptionsByEmail(email)` | List subscriptions by email |
| `useManageSubscription()` | Cancel/update subscriptions |
| `useProducts()` | List all products |
| `useProduct(id)` | Get single product |
| `useCreateProduct()` | Create a product |
| `useCreateRefund()` | Create a refund |
| `useCheckout(id)` | Get checkout session |
| `useUserCheckouts(userId)` | List user's checkouts |
| `usePaymentRefunds(paymentId)` | List refunds for a payment |

## Demo App

A working demo is included in `/demo`:

```bash
cd demo
npm install
npm run dev
```

## Testing

```bash
npm test              # Run tests
npm run test:coverage # Run with coverage report
```

## Tech Stack

- **Convex** ^1.16.0 — Backend framework
- **TypeScript** 5.x — Strict mode
- **React** 18/19 — Frontend hooks (optional peer dependency)
- **Jest** — Test framework

## Requirements Checklist

| # | Requirement | Evidence |
|---|---|---|
| 1 | Convex actions for checkouts and products | `convex/checkouts.ts`, `convex/products.ts`, `convex/subscriptions.ts` |
| 2 | Webhook handler with signature verification | `convex/http.ts`, `convex/webhookVerify.ts` (HMAC-SHA256 + `timingSafeEqual`) |
| 3 | Database schema for payment/subscription state | `convex/schema.ts` — 6 tables with indexes |
| 4 | TypeScript types matching CREEM API | `convex/creemTypes.ts` — 323 lines of types |
| 5 | React hooks for client-side integration | `src/react-hooks.tsx` — 17 hooks |
| 6 | Real-time updates via Convex reactivity | Hooks use `useQuery()` for live updates |
| 7 | GitHub repository with examples | This repo + `demo/` app |
| 8 | Integration guide with step-by-step setup | `INTEGRATION_GUIDE.md` — 537 lines, 10 sections |
| 9 | Demo app showing full checkout flow | `demo/` — Vite + React app |
| 10 | Full TypeScript with strict mode | `strict: true`, `tsc --noEmit` passes clean |
| 11 | Unit tests with >80% coverage | 211 tests, 99.76% statements, 100% lines |
| 12 | Works with Convex latest stable | `convex: "^1.16.0"` |
| 13 | Follows Convex best practices | `action()`, `mutation()`, `query()`, `httpRouter()`, `v.*` validation |

## License

MIT

## Links

- [CREEM Documentation](https://docs.creem.io/)
- [Convex Documentation](https://docs.convex.dev/)
- [GitHub Repository](https://github.com/samolubukun/Creem-Convex)
