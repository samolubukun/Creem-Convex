# API Reference

Complete API documentation for Convex CREEM integration.

## Table of Contents

- [React Hooks](#react-hooks)
- [Convex Actions](#convex-actions)
- [Convex Queries](#convex-queries)
- [Convex Mutations](#convex-mutations)
- [TypeScript Types](#typescript-types)
- [Error Handling](#error-handling)

## React Hooks

### useCreemCheckout()

Create checkout sessions from React components.

```tsx
const { createCheckout, isLoading, error } = useCreemCheckout();
```

**Returns:**
- `createCheckout: (params) => Promise<string>` - Function to create checkout
- `isLoading: boolean` - Loading state
- `error: Error | null` - Error state

**Example:**
```tsx
const { createCheckout } = useCreemCheckout();

const handleCheckout = async () => {
  const url = await createCheckout({
    productId: 'prod_123',
    successUrl: 'https://app.com/success',
    cancelUrl: 'https://app.com/cancel',
    customerEmail: 'user@example.com',
  });
  window.location.href = url;
};
```

### usePaymentStatus(paymentId)

Watch payment status with real-time updates.

```tsx
const payment = usePaymentStatus('pay_123');
```

**Parameters:**
- `paymentId: string | undefined` - CREEM payment ID

**Returns:**
- `DbPayment | undefined` - Payment object with real-time updates

**Example:**
```tsx
const payment = usePaymentStatus(paymentId);

if (payment?.status === 'succeeded') {
  return <Success />;
}
```

### useUserPayments(userId, status?)

List user payments with real-time updates.

```tsx
const payments = useUserPayments('user_123', 'succeeded');
```

**Parameters:**
- `userId: string | undefined` - User ID
- `status?: string` - Optional status filter

**Returns:**
- `DbPayment[] | undefined` - Array of payment objects

### useSubscription(subscriptionId)

Watch subscription with real-time updates.

```tsx
const subscription = useSubscription('sub_123');
```

**Parameters:**
- `subscriptionId: string | undefined` - CREEM subscription ID

**Returns:**
- `DbSubscription | undefined` - Subscription object

### useUserSubscriptions(userId, status?)

List user subscriptions with real-time updates.

```tsx
const subscriptions = useUserSubscriptions('user_123', 'active');
```

**Parameters:**
- `userId: string | undefined` - User ID
- `status?: string` - Optional status filter

**Returns:**
- `DbSubscription[] | undefined` - Array of subscription objects

### useManageSubscription()

Update and cancel subscriptions.

```tsx
const { updateSubscription, cancelSubscription, isLoading, error } = useManageSubscription();
```

**Returns:**
- `updateSubscription: (id, updates) => Promise<CreemSubscription>`
- `cancelSubscription: (id) => Promise<CreemSubscription>`
- `isLoading: boolean`
- `error: Error | null`

**Example:**
```tsx
const { cancelSubscription } = useManageSubscription();

await cancelSubscription('sub_123');
```

### useProducts(activeOnly?)

List products with real-time updates.

```tsx
const products = useProducts(true);
```

**Parameters:**
- `activeOnly?: boolean` - Only show active products (default: true)

**Returns:**
- `DbProduct[] | undefined` - Array of product objects

### useCreateProduct()

Create new products.

```tsx
const { createProduct, isLoading, error } = useCreateProduct();
```

**Returns:**
- `createProduct: (params) => Promise<{ productId, creemProductId }>`
- `isLoading: boolean`
- `error: Error | null`

## Convex Actions

### creem.products.createProduct

Create a new product in CREEM.

```typescript
await ctx.runAction(api.creem.products.createProduct, {
  name: 'Pro Plan',
  description: 'Professional features',
  price: 2999,
  currency: 'usd',
  interval: 'month',
  intervalCount: 1,
});
```

**Parameters:**
- `name: string` - Product name
- `description?: string` - Product description
- `price: number` - Price in cents
- `currency: string` - Currency code (e.g., 'usd')
- `interval?: BillingInterval` - Billing interval
- `intervalCount?: number` - Interval count
- `metadata?: any` - Custom metadata

**Returns:**
```typescript
{
  productId: Id<"products">,
  creemProductId: string
}
```

### creem.checkouts.createCheckout

Create a checkout session.

```typescript
await ctx.runAction(api.creem.checkouts.createCheckout, {
  productId: 'prod_123',
  successUrl: 'https://app.com/success',
  cancelUrl: 'https://app.com/cancel',
  customerEmail: 'user@example.com',
});
```

**Parameters:**
- `productId: string` - CREEM product ID
- `successUrl: string` - Success redirect URL
- `cancelUrl: string` - Cancel redirect URL
- `userId?: string` - Internal user ID
- `customerEmail?: string` - Customer email
- `metadata?: any` - Custom metadata
- `expiresInMinutes?: number` - Session expiry

**Returns:**
```typescript
{
  checkoutId: string,
  checkoutUrl: string
}
```

### creem.subscriptions.cancelSubscription

Cancel a subscription.

```typescript
await ctx.runAction(api.creem.subscriptions.cancelSubscription, {
  subscriptionId: 'sub_123',
});
```

**Parameters:**
- `subscriptionId: string` - CREEM subscription ID

**Returns:**
- `CreemSubscription` - Updated subscription object

### creem.checkouts.createRefund

Create a refund for a payment.

```typescript
await ctx.runAction(api.creem.checkouts.createRefund, {
  paymentId: 'pay_123',
  amount: 1000,
  reason: 'customer_request',
});
```

**Parameters:**
- `paymentId: string` - CREEM payment ID
- `amount?: number` - Amount to refund (defaults to full)
- `reason?: string` - Refund reason
- `metadata?: any` - Custom metadata

**Returns:**
- `CreemRefund` - Refund object

## Convex Queries

### creem.queries.getPaymentByCreemId

Get payment by CREEM ID.

```typescript
const payment = await ctx.runQuery(api.creem.queries.getPaymentByCreemId, {
  creemPaymentId: 'pay_123',
});
```

### creem.queries.listPaymentsByUser

List payments for a user.

```typescript
const payments = await ctx.runQuery(api.creem.queries.listPaymentsByUser, {
  userId: 'user_123',
  status: 'succeeded', // optional
});
```

### creem.queries.listSubscriptionsByUser

List subscriptions for a user.

```typescript
const subscriptions = await ctx.runQuery(api.creem.queries.listSubscriptionsByUser, {
  userId: 'user_123',
  status: 'active', // optional
});
```

### creem.queries.listAllProducts

List all products.

```typescript
const products = await ctx.runQuery(api.creem.queries.listAllProducts, {
  activeOnly: true,
});
```

## Convex Mutations

### creem.mutations.upsertPayment

Create or update a payment record.

```typescript
await ctx.runMutation(api.creem.mutations.upsertPayment, {
  creemPaymentId: 'pay_123',
  productId: 'prod_123',
  amount: 2999,
  currency: 'usd',
  status: 'succeeded',
  createdAt: Date.now(),
  updatedAt: Date.now(),
});
```

### creem.mutations.upsertSubscription

Create or update a subscription record.

```typescript
await ctx.runMutation(api.creem.mutations.upsertSubscription, {
  creemSubscriptionId: 'sub_123',
  productId: 'prod_123',
  status: 'active',
  currentPeriodStart: Date.now(),
  currentPeriodEnd: Date.now() + 30 * 24 * 3600000,
  cancelAtPeriodEnd: false,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});
```

## TypeScript Types

### PaymentStatus

```typescript
type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'succeeded' 
  | 'failed' 
  | 'canceled' 
  | 'refunded';
```

### SubscriptionStatus

```typescript
type SubscriptionStatus = 
  | 'active' 
  | 'past_due' 
  | 'canceled' 
  | 'paused' 
  | 'trialing';
```

### BillingInterval

```typescript
type BillingInterval = 'day' | 'week' | 'month' | 'year' | 'one_time';
```

### CreemProduct

```typescript
interface CreemProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval?: BillingInterval;
  intervalCount?: number;
  metadata?: Record<string, any>;
  active: boolean;
  createdAt: number;
  updatedAt: number;
}
```

### CreemPayment

```typescript
interface CreemPayment {
  id: string;
  checkoutId?: string;
  customerId?: string;
  productId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  customerInfo?: CustomerInfo;
  metadata?: Record<string, any>;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}
```

## Error Handling

### CreemError

```typescript
class CreemError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  );
}
```

**Example:**
```typescript
try {
  await createCheckout(params);
} catch (error) {
  if (error instanceof CreemError) {
    console.error('CREEM Error:', error.code, error.message);
    console.error('Details:', error.details);
  }
}
```

### Common Error Codes

- `INVALID_API_KEY` - API key is invalid or missing
- `PRODUCT_NOT_FOUND` - Product doesn't exist
- `INVALID_CHECKOUT` - Checkout session is invalid
- `PAYMENT_FAILED` - Payment processing failed
- `SUBSCRIPTION_NOT_FOUND` - Subscription doesn't exist
- `WEBHOOK_VERIFICATION_FAILED` - Webhook signature is invalid

## Best Practices

1. **Always handle errors** in your UI
2. **Show loading states** during async operations
3. **Use real-time hooks** for automatic updates
4. **Verify webhooks** for security
5. **Store metadata** for additional context
6. **Test with CREEM test mode** before production

## Support

- [GitHub Issues](https://github.com/yourusername/convex-creem/issues)
- [Integration Guide](./INTEGRATION_GUIDE.md)
- [Demo Application](./demo)
