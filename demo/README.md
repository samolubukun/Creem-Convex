# Demo Application Guide

This guide explains how to run and explore the Convex CREEM demo application.

## Overview

The demo app showcases:
- Product catalog with real-time updates
- Checkout flow integration
- Payment history tracking
- Subscription management
- Real-time status updates via Convex reactivity

## Prerequisites

1. Node.js 20 or later
2. A Convex account
3. A CREEM account (test mode is fine)

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install demo dependencies
cd demo
npm install
```

### 2. Configure Convex

From the root directory:

```bash
npx convex dev
```

This will:
- Create your Convex project
- Start the development server
- Provide your Convex URL

### 3. Set Environment Variables

#### Convex Environment Variables

In the Convex dashboard (https://dashboard.convex.dev):

1. Go to your project settings
2. Add environment variables:
   ```
   CREEM_API_KEY=your_creem_test_api_key
   CREEM_WEBHOOK_SECRET=your_webhook_secret
   ```

#### Demo App Environment Variables

Create `demo/.env.local`:

```env
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

Copy the URL from `npx convex dev` output.

### 4. Seed Demo Products

Create some test products:

```bash
# From root directory
npx convex run convex/seedProducts.ts
```

Or manually in the Convex dashboard:

```javascript
const api = require('./_generated/api');

// Run this in the dashboard
await ctx.runAction(api.creem.products.createProduct, {
  name: 'Starter Plan',
  description: 'Perfect for individuals',
  price: 999, // $9.99
  currency: 'usd',
  interval: 'month'
});

await ctx.runAction(api.creem.products.createProduct, {
  name: 'Pro Plan',
  description: 'For professionals',
  price: 2999, // $29.99
  currency: 'usd',
  interval: 'month'
});

await ctx.runAction(api.creem.products.createProduct, {
  name: 'One-Time Purchase',
  description: 'Lifetime access',
  price: 9999, // $99.99
  currency: 'usd',
  interval: 'one_time'
});
```

### 5. Setup Webhooks (Optional for Demo)

For full functionality, set up webhooks:

1. Get your webhook URL: `https://your-deployment.convex.site/creem-webhook`
2. Add it to CREEM dashboard
3. Test using CREEM's webhook testing tool

### 6. Run the Demo

```bash
cd demo
npm run dev
```

Open http://localhost:5173 in your browser.

## Using the Demo

### Product Catalog

1. **View Products**: The Products tab shows all active products
2. **Buy Now**: Click "Buy Now" to initiate checkout
3. **Checkout Flow**: You'll be redirected to CREEM's checkout page
4. **Test Payment**: Use test card `4242 4242 4242 4242`

### Payment History

1. **Enter Email**: Set your email in the input field
2. **View Payments**: Switch to "My Payments" tab
3. **Real-time Updates**: Payment status updates automatically
4. **Status Badges**: Color-coded badges show payment state

### Subscription Management

1. **View Subscriptions**: Switch to "My Subscriptions" tab
2. **Monitor Status**: See subscription status and renewal dates
3. **Cancel**: Cancel active subscriptions with one click
4. **Real-time Updates**: Status changes reflect immediately

## Testing Features

### Test Successful Payment

1. Click "Buy Now" on any product
2. Use test card: `4242 4242 4242 4242`
3. Any future expiry date
4. Any CVC
5. Complete checkout
6. Return to demo app
7. View payment in "My Payments"

### Test Failed Payment

1. Use declined card: `4000 0000 0000 0002`
2. Complete checkout
3. See failure reflected in payment history

### Test Subscriptions

1. Purchase a monthly/yearly product
2. View in "My Subscriptions"
3. Cancel subscription
4. See status update immediately

### Test Real-time Updates

1. Open demo in two browser windows
2. Make a purchase in one window
3. Watch it appear in the other window
4. This demonstrates Convex's real-time reactivity

## Architecture

### Frontend Components

```
demo/src/
├── App.tsx                    # Main app with tab navigation
├── components/
│   ├── ProductList.tsx       # Product catalog
│   ├── PaymentList.tsx       # Payment history
│   └── SubscriptionList.tsx  # Subscription management
├── main.tsx                   # Entry point with ConvexProvider
└── index.css                  # Styling
```

### Data Flow

```
User Action
    ↓
React Component
    ↓
Convex Hook (useCreemCheckout)
    ↓
Convex Action (createCheckout)
    ↓
CREEM API
    ↓
Webhook → Convex HTTP Endpoint
    ↓
Convex Mutation (updatePaymentStatus)
    ↓
Convex Query (real-time update)
    ↓
React Component (automatic re-render)
```

## Customization

### Styling

Edit `demo/src/index.css` to customize the appearance:

```css
/* Change primary color */
button {
  background-color: #your-color;
}

/* Customize cards */
.product-card {
  border: 2px solid #your-color;
}
```

### Add Features

#### Add Customer Authentication

```tsx
// demo/src/App.tsx
import { useAuth } from 'your-auth-provider';

function App() {
  const { user } = useAuth();
  const userEmail = user?.email || 'demo@example.com';
  
  // Use userEmail throughout
}
```

#### Add Analytics

```tsx
// demo/src/components/ProductList.tsx
const handleBuyNow = async (productId: string) => {
  // Track event
  analytics.track('checkout_started', { productId });
  
  const checkoutUrl = await createCheckout({
    productId,
    // ...
  });
  
  window.location.href = checkoutUrl;
};
```

#### Add Email Notifications

```typescript
// convex/webhooks.ts
async function handlePaymentEvent(ctx: any, event: WebhookEvent) {
  // Update database
  await ctx.runMutation(/* ... */);
  
  // Send email notification
  await ctx.runAction(api.emails.sendPaymentConfirmation, {
    email: event.data.customerInfo?.email,
    payment: event.data,
  });
}
```

## Troubleshooting

### Products Not Showing

**Problem**: Product list is empty

**Solution**:
1. Check if products are seeded: `npx convex run convex/seedProducts.ts`
2. Verify CREEM_API_KEY is set in Convex dashboard
3. Check browser console for errors

### Checkout Fails

**Problem**: "Buy Now" button doesn't work

**Solution**:
1. Check browser console for errors
2. Verify Convex connection (look for WebSocket errors)
3. Ensure CREEM_API_KEY is valid
4. Check network tab for failed requests

### Payments Not Updating

**Problem**: Payment status doesn't update

**Solution**:
1. Verify webhook is configured correctly
2. Check webhook URL is accessible
3. Look at Convex logs for webhook errors
4. Test webhook using CREEM dashboard

### Real-time Not Working

**Problem**: Changes don't appear in real-time

**Solution**:
1. Verify ConvexProvider is wrapping your app
2. Check Convex WebSocket connection
3. Ensure you're using Convex hooks (not regular async calls)
4. Check browser console for subscription errors

## Performance Tips

### 1. Optimize Queries

Use indexes for faster queries:

```typescript
// Already included in schema
.index('by_user', ['userId'])
.index('by_status', ['status'])
```

### 2. Pagination

For large datasets, implement pagination:

```tsx
const payments = useUserPayments(userId);
const latestPayments = payments?.slice(0, 10); // Show latest 10
```

### 3. Debounce Email Input

Prevent excessive queries:

```tsx
import { useDebouncedValue } from './hooks/useDebouncedValue';

const debouncedEmail = useDebouncedValue(userEmail, 500);
const payments = usePaymentsByEmail(debouncedEmail);
```

## Next Steps

- Customize the demo for your use case
- Add authentication
- Implement email notifications
- Add invoice generation
- Create admin dashboard
- Deploy to production

## Resources

- [Main README](../README.md)
- [Integration Guide](../INTEGRATION_GUIDE.md)
- [Convex Docs](https://docs.convex.dev)
- [CREEM Docs](https://docs.creem.io)

## Support

If you encounter issues:
1. Check this guide's troubleshooting section
2. Review Convex logs
3. Check CREEM webhook logs
4. Open an issue on GitHub
