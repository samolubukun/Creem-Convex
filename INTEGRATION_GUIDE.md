# Convex CREEM Integration Guide

Complete step-by-step guide for integrating CREEM payments into your Convex application.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Initial Setup](#initial-setup)
4. [Configuration](#configuration)
5. [Backend Integration](#backend-integration)
6. [Frontend Integration](#frontend-integration)
7. [Webhook Setup](#webhook-setup)
8. [Testing](#testing)
9. [Production Deployment](#production-deployment)
10. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting, ensure you have:

- Node.js 20 or later
- A Convex account ([sign up here](https://www.convex.dev))
- A CREEM account ([sign up here](https://creem.io))
- Basic knowledge of React and TypeScript

## Installation

### 1. Install Dependencies

```bash
npm install convex
```

**Note:** The CREEM API client is built into this integration - no separate SDK needed!

### 2. Initialize Convex

If you haven't already initialized Convex in your project:

```bash
npx convex dev
```

This will:
- Create a `convex/` directory
- Set up your Convex project
- Generate `convex/_generated/` files

## Initial Setup

### 1. Copy Convex Functions

Copy the CREEM integration files to your Convex directory:

```bash
# Option 1: Copy from node_modules
cp -r node_modules/convex-creem/convex/* convex/

# Option 2: If using the source repository
cp -r path/to/convex-creem/convex/* convex/
```

Your `convex/` directory should now include:
- `schema.ts` - Database schema
- `types.ts` - TypeScript types
- `creemClient.ts` - CREEM API client
- `webhookUtils.ts` - Webhook verification
- `products.ts` - Product actions
- `checkouts.ts` - Checkout actions
- `subscriptions.ts` - Subscription actions
- `queries.ts` - Database queries
- `mutations.ts` - Database mutations
- `webhooks.ts` - Webhook event processing
- `http.ts` - HTTP endpoints

### 2. Update Your Schema

If you already have a Convex schema, merge the CREEM tables with your existing schema:

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Your existing tables
  users: defineTable({
    // ... your user fields
  }),

  // CREEM tables (from convex-creem)
  products: defineTable({
    // ... CREEM product fields
  }).index('by_creem_id', ['creemProductId']),
  
  // ... other CREEM tables
});
```

## Configuration

### 1. Set Environment Variables

In your Convex dashboard (https://dashboard.convex.dev), navigate to your project settings and add:

```
CREEM_API_KEY=your_creem_api_key
CREEM_WEBHOOK_SECRET=your_creem_webhook_secret
```

To get these values:
1. Log in to your CREEM dashboard
2. Go to Settings → API Keys
3. Copy your API key
4. Copy your webhook secret (or generate a new one)

### 2. Configure Frontend

Create a `.env.local` file in your project root:

```env
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

Get your Convex URL from the dashboard after running `npx convex dev`.

### 3. Sync Your Products

Instead of creating products manually, it's recommended to synchronize your existing product catalog from CREEM:

```bash
# Register functions
npx convex dev --once

# Run the sync action
npx convex run syncProducts
```

This will:
- Fetch all products from your CREEM dashboard
- Store them in the Convex `products` table
- Handle test/production environments automatically

## Backend Integration

### 1. Create Products (Optional)

If you prefer to create products programmatically:

```typescript
// convex/seedProducts.ts
import { action } from './_generated/server';
import { api } from './_generated/api';

export default action(async (ctx) => {
  // Create a one-time product
  await ctx.runAction(api.products.createProduct, {
    name: 'Premium Plan',
    description: 'Access to all premium features',
    price: 2999, // $29.99 in cents
    currency: 'usd',
    interval: 'one_time',
  });

  // Create a subscription product
  await ctx.runAction(api.creem.products.createProduct, {
    name: 'Monthly Subscription',
    description: 'Billed monthly',
    price: 999, // $9.99 per month
    currency: 'usd',
    interval: 'month',
    intervalCount: 1,
  });
});
```

Run it from the dashboard or CLI:

```bash
npx convex run seedProducts
```

### 2. Access Products in Queries

```typescript
// convex/myQueries.ts
import { query } from './_generated/server';
import { api } from './_generated/api';

export const getAvailableProducts = query(async (ctx) => {
  return await ctx.runQuery(api.creem.queries.listAllProducts, {
    activeOnly: true,
  });
});
```

## Frontend Integration

### 1. Setup Convex Provider

Wrap your app with ConvexProvider:

```tsx
// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import App from './App';

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConvexProvider client={convex}>
      <App />
    </ConvexProvider>
  </React.StrictMode>
);
```

### 2. Use React Hooks

#### Display Products

```tsx
// src/components/ProductCatalog.tsx
import { useProducts, useCreemCheckout } from 'convex-creem';

export function ProductCatalog() {
  const products = useProducts(true); // Only active products
  const { createCheckout, isLoading } = useCreemCheckout();

  const handlePurchase = async (productId: string) => {
    const checkoutUrl = await createCheckout({
      productId,
      successUrl: `${window.location.origin}/success`,
      cancelUrl: `${window.location.origin}/cancel`,
      customerEmail: 'user@example.com', // Get from auth
    });
    
    window.location.href = checkoutUrl;
  };

  if (!products) return <div>Loading...</div>;

  return (
    <div>
      {products.map((product) => (
        <div key={product._id}>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <p>${(product.price / 100).toFixed(2)}</p>
          <button 
            onClick={() => handlePurchase(product.creemProductId)}
            disabled={isLoading}
          >
            Buy Now
          </button>
        </div>
      ))}
    </div>
  );
}
```

#### Track Payment Status

```tsx
// src/components/PaymentStatus.tsx
import { usePaymentStatus } from 'convex-creem';

export function PaymentStatus({ paymentId }: { paymentId: string }) {
  const payment = usePaymentStatus(paymentId);

  if (!payment) return <div>Loading payment...</div>;

  return (
    <div>
      <h3>Payment Status</h3>
      <p>Status: {payment.status}</p>
      <p>Amount: ${(payment.amount / 100).toFixed(2)}</p>
      {payment.status === 'succeeded' && (
        <p>✅ Payment successful!</p>
      )}
    </div>
  );
}
```

#### Manage Subscriptions

```tsx
// src/components/Subscriptions.tsx
import { useUserSubscriptions, useManageSubscription } from 'convex-creem';

export function Subscriptions({ userId }: { userId: string }) {
  const subscriptions = useUserSubscriptions(userId);
  const { cancelSubscription, isLoading } = useManageSubscription();

  const handleCancel = async (subscriptionId: string) => {
    if (confirm('Are you sure you want to cancel?')) {
      await cancelSubscription(subscriptionId);
    }
  };

  if (!subscriptions) return <div>Loading...</div>;

  return (
    <div>
      {subscriptions.map((sub) => (
        <div key={sub._id}>
          <p>Status: {sub.status}</p>
          <p>Next billing: {new Date(sub.currentPeriodEnd).toLocaleDateString()}</p>
          {sub.status === 'active' && (
            <button 
              onClick={() => handleCancel(sub.creemSubscriptionId)}
              disabled={isLoading}
            >
              Cancel Subscription
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
```

## Webhook Setup

### 1. Get Your Webhook URL

After deploying, your webhook endpoint will be:

```
https://your-deployment.convex.site/creem-webhook
```

Find your deployment URL in the Convex dashboard.

### 2. Register Webhook in CREEM

1. Log in to your CREEM dashboard
2. Go to Settings → Webhooks
3. Click "Add Endpoint"
4. Enter your webhook URL: `https://your-deployment.convex.site/creem-webhook`
5. Select events to listen for:
   - `payment.succeeded`
   - `payment.failed`
   - `subscription.created`
   - `subscription.updated`
   - `subscription.canceled`
   - `checkout.completed`
6. Save the webhook endpoint

### 3. Verify Webhook

Test your webhook using CREEM's dashboard:
1. Go to Webhooks → Your Endpoint
2. Click "Send Test Event"
3. Check your Convex logs for the received event

### 4. Handle Webhook Events

The integration automatically handles these events:
- Updates payment status
- Creates/updates subscriptions
- Logs all events for debugging

You can extend the webhook handler:

```typescript
// convex/webhooks.ts
// Add custom logic after webhook processing

async function handlePaymentSuccess(ctx: any, payment: any) {
  // Your custom logic
  // e.g., send confirmation email, unlock features, etc.
}
```

## Testing

### 1. Local Development

```bash
# Terminal 1: Start Convex
npx convex dev

# Terminal 2: Start your app
npm run dev
```

### 2. Test Payments

Use CREEM's test mode:
- Test Card: `4242 4242 4242 4242`
- Any future expiry date
- Any CVC

### 3. Run Unit Tests

```bash
npm test
npm run test:coverage
```

### 4. Test Webhooks Locally

Use a tool like [ngrok](https://ngrok.com/) or [localtunnel](https://localtunnel.github.io/www/) to expose your local Convex deployment:

```bash
npx convex dev --tunnel
```

This provides a public URL for webhook testing.

## Production Deployment

### 1. Deploy Convex Functions

```bash
npx convex deploy
```

### 2. Set Production Environment Variables

In the Convex dashboard, go to Settings → Environment Variables and update:
- Set production CREEM API keys
- Verify webhook secret matches CREEM

### 3. Update Webhook URL

Update your CREEM webhook endpoint to point to your production URL:
```
https://your-production.convex.site/creem-webhook
```

### 4. Deploy Your Frontend

Update your frontend with the production Convex URL:

```env
VITE_CONVEX_URL=https://your-production.convex.cloud
```

Then deploy your frontend (Vercel, Netlify, etc.).

## Troubleshooting

### Webhooks Not Received

1. **Check webhook URL** - Verify it's accessible:
   ```bash
   curl https://your-deployment.convex.site/creem-webhook/health
   ```

2. **Verify signature secret** - Ensure it matches in both Convex and CREEM

3. **Check Convex logs** - Look for webhook processing errors

4. **Test webhook manually** - Use CREEM dashboard to send test events

### Payments Not Updating

1. **Check database** - Verify payment records exist:
   ```typescript
   // In Convex dashboard
   db.query('payments').collect()
   ```

2. **Verify API key** - Ensure CREEM_API_KEY is set correctly

3. **Check action logs** - Look for errors in checkout creation

### Real-time Updates Not Working

1. **Verify Convex connection** - Check browser console for connection errors

2. **Check query subscriptions** - Ensure components are using Convex hooks

3. **Verify data exists** - Check database has records to query

### Test Coverage Issues

Run tests with verbose output:

```bash
npm test -- --verbose --coverage
```

Check `coverage/` directory for detailed reports.

## Best Practices

### 1. Error Handling

Always handle errors in your components:

```tsx
const { createCheckout, error } = useCreemCheckout();

if (error) {
  return <div>Error: {error.message}</div>;
}
```

### 2. Loading States

Show loading indicators for better UX:

```tsx
const { createCheckout, isLoading } = useCreemCheckout();

<button disabled={isLoading}>
  {isLoading ? 'Processing...' : 'Buy Now'}
</button>
```

### 3. Security

- Never expose API keys in frontend code
- Always verify webhook signatures
- Use HTTPS in production
- Validate user permissions before creating checkouts

### 4. User Experience

- Redirect to success page after payment
- Show clear error messages
- Provide receipt/confirmation emails
- Allow users to view payment history

## Next Steps

- Read the [API Reference](./README.md#api-reference)
- Explore the [Demo Application](./demo)
- Join the [Community Discord](#)
- Check out [Advanced Patterns](#)

## Support

- [GitHub Issues](https://github.com/yourusername/convex-creem/issues)
- [Convex Discord](https://convex.dev/community)
- [CREEM Support](https://creem.io/support)

## Additional Resources

- [Convex Documentation](https://docs.convex.dev)
- [CREEM Documentation](https://docs.creem.io)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev)
