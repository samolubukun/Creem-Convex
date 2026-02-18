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

All hooks are exported from `src/react-hooks.tsx`. Import them using relative paths:

```tsx
import { useCreemCheckout, useProducts } from '../src/react-hooks';
```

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

Watch payment status with real-time updates via CREEM payment ID.

```tsx
const payment = usePaymentStatus('pay_123');
```

**Parameters:**
- `paymentId: string | undefined` - CREEM payment ID

**Returns:**
- `Payment | undefined` - Payment object with real-time updates

### usePayment(paymentId)

Get a payment by internal Convex document ID.

```tsx
const payment = usePayment(paymentId);
```

**Parameters:**
- `paymentId: Id<'payments'> | undefined` - Convex document ID

**Returns:**
- `Payment | undefined` - Payment object with real-time updates

### useUserPayments(userId, status?)

List user payments with real-time updates.

```tsx
const payments = useUserPayments('user_123', 'succeeded');
```

**Parameters:**
- `userId: string | undefined` - User ID
- `status?: string` - Optional status filter

**Returns:**
- `Payment[] | undefined` - Array of payment objects

### usePaymentsByEmail(email, status?)

List payments by email address with real-time updates.

```tsx
const payments = usePaymentsByEmail('user@example.com', 'succeeded');
```

**Parameters:**
- `email: string | undefined` - Email address
- `status?: string` - Optional status filter

**Returns:**
- `Payment[] | undefined` - Array of payment objects

### useSubscription(subscriptionId)

Watch a subscription with real-time updates.

```tsx
const subscription = useSubscription('sub_123');
```

**Parameters:**
- `subscriptionId: string | undefined` - CREEM subscription ID

**Returns:**
- `Subscription | undefined` - Subscription object

### useUserSubscriptions(userId, status?)

List user subscriptions with real-time updates.

```tsx
const subscriptions = useUserSubscriptions('user_123', 'active');
```

**Parameters:**
- `userId: string | undefined` - User ID
- `status?: string` - Optional status filter

**Returns:**
- `Subscription[] | undefined` - Array of subscription objects

### useSubscriptionsByEmail(email, status?)

List subscriptions by email address with real-time updates.

```tsx
const subscriptions = useSubscriptionsByEmail('user@example.com');
```

**Parameters:**
- `email: string | undefined` - Email address
- `status?: string` - Optional status filter

**Returns:**
- `Subscription[] | undefined` - Array of subscription objects

### useManageSubscription()

Update and cancel subscriptions.

```tsx
const { updateSubscription, cancelSubscription, isLoading, error } = useManageSubscription();
```

**Returns:**
- `updateSubscription: (subscriptionId: string, updates: { cancelAtPeriodEnd?: boolean; metadata?: any }) => Promise<CreemSubscription>`
- `cancelSubscription: (subscriptionId: string) => Promise<CreemSubscription>`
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
- `activeOnly?: boolean` - Only show active products (default: `true`)

**Returns:**
- `Product[] | undefined` - Array of product objects

### useProduct(productId)

Get a single product by CREEM product ID.

```tsx
const product = useProduct('prod_123');
```

**Parameters:**
- `productId: string | undefined` - CREEM product ID

**Returns:**
- `Product | undefined` - Product object

### useCreateProduct()

Create new products.

```tsx
const { createProduct, isLoading, error } = useCreateProduct();
```

**Returns:**
- `createProduct: (params) => Promise<{ productId: string, creemProductId: string }>`
- `isLoading: boolean`
- `error: Error | null`

### useCreateRefund()

Create refunds for payments.

```tsx
const { createRefund, isLoading, error } = useCreateRefund();
```

**Returns:**
- `createRefund: (params: { paymentId: string; amount?: number; reason?: string; metadata?: any }) => Promise<CreemRefund>`
- `isLoading: boolean`
- `error: Error | null`

### useCheckout(checkoutId)

Watch a checkout session with real-time updates.

```tsx
const checkout = useCheckout('chk_123');
```

**Parameters:**
- `checkoutId: string | undefined` - CREEM checkout ID

**Returns:**
- `Checkout | undefined` - Checkout object

### useUserCheckouts(userId)

List checkout sessions for a user.

```tsx
const checkouts = useUserCheckouts('user_123');
```

**Parameters:**
- `userId: string | undefined` - User ID

**Returns:**
- `Checkout[] | undefined` - Array of checkout objects

### usePaymentRefunds(paymentId)

List refunds for a specific payment.

```tsx
const refunds = usePaymentRefunds('pay_123');
```

**Parameters:**
- `paymentId: string | undefined` - CREEM payment ID

**Returns:**
- `Refund[] | undefined` - Array of refund objects

---

## Convex Actions

All actions are called via `api.<module>.<action>`:

### products.createProduct

Create a new product in CREEM.

```typescript
await ctx.runAction(api.products.createProduct, {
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
{ productId: string, creemProductId: string }
```

### products.getProduct

Get a product from the CREEM API.

```typescript
await ctx.runAction(api.products.getProduct, {
  productId: 'prod_123',
});
```

### products.listProducts

List products from the CREEM API.

```typescript
await ctx.runAction(api.products.listProducts, {});
```

### products.updateProduct

Update a product in CREEM.

```typescript
await ctx.runAction(api.products.updateProduct, {
  productId: 'prod_123',
  name: 'Updated Name',
  price: 3999,
});
```

### checkouts.createCheckout

Create a checkout session.

```typescript
await ctx.runAction(api.checkouts.createCheckout, {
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
{ checkoutId: string, checkoutUrl: string }
```

### checkouts.getCheckout

Get checkout details from the CREEM API.

```typescript
await ctx.runAction(api.checkouts.getCheckout, {
  checkoutId: 'chk_123',
});
```

### checkouts.getPayment

Get payment details from the CREEM API.

```typescript
await ctx.runAction(api.checkouts.getPayment, {
  paymentId: 'pay_123',
});
```

### checkouts.listPayments

List payments from the CREEM API.

```typescript
await ctx.runAction(api.checkouts.listPayments, {});
```

### checkouts.createRefund

Create a refund for a payment.

```typescript
await ctx.runAction(api.checkouts.createRefund, {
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

### checkouts.getRefund

Get refund details from the CREEM API.

```typescript
await ctx.runAction(api.checkouts.getRefund, {
  refundId: 'ref_123',
});
```

### subscriptions.getSubscription

Get subscription details from the CREEM API.

```typescript
await ctx.runAction(api.subscriptions.getSubscription, {
  subscriptionId: 'sub_123',
});
```

### subscriptions.listSubscriptions

List subscriptions from the CREEM API.

```typescript
await ctx.runAction(api.subscriptions.listSubscriptions, {});
```

### subscriptions.updateSubscription

Update a subscription.

```typescript
await ctx.runAction(api.subscriptions.updateSubscription, {
  subscriptionId: 'sub_123',
  cancelAtPeriodEnd: true,
});
```

### subscriptions.cancelSubscription

Cancel a subscription.

```typescript
await ctx.runAction(api.subscriptions.cancelSubscription, {
  subscriptionId: 'sub_123',
});
```

**Parameters:**
- `subscriptionId: string` - CREEM subscription ID

**Returns:**
- `CreemSubscription` - Updated subscription object

---

## Convex Queries

All queries are called via `api.queries.<name>`:

### queries.getProductById

Get a product by internal Convex ID.

```typescript
const product = await ctx.runQuery(api.queries.getProductById, { productId });
```

### queries.getProductByCreemId

Get a product by CREEM product ID.

```typescript
const product = await ctx.runQuery(api.queries.getProductByCreemId, {
  creemProductId: 'prod_123',
});
```

### queries.listAllProducts

List all products.

```typescript
const products = await ctx.runQuery(api.queries.listAllProducts, {
  activeOnly: true,
});
```

### queries.getPaymentById

Get a payment by internal Convex ID.

```typescript
const payment = await ctx.runQuery(api.queries.getPaymentById, { paymentId });
```

### queries.getPaymentByCreemId

Get payment by CREEM ID.

```typescript
const payment = await ctx.runQuery(api.queries.getPaymentByCreemId, {
  creemPaymentId: 'pay_123',
});
```

### queries.listPaymentsByUser

List payments for a user.

```typescript
const payments = await ctx.runQuery(api.queries.listPaymentsByUser, {
  userId: 'user_123',
  status: 'succeeded', // optional
});
```

### queries.listPaymentsByEmail

List payments by email address.

```typescript
const payments = await ctx.runQuery(api.queries.listPaymentsByEmail, {
  email: 'user@example.com',
  status: 'succeeded', // optional
});
```

### queries.listPaymentsByStatus

List payments filtered by status.

```typescript
const payments = await ctx.runQuery(api.queries.listPaymentsByStatus, {
  status: 'succeeded',
});
```

### queries.getSubscriptionById

Get a subscription by internal Convex ID.

```typescript
const sub = await ctx.runQuery(api.queries.getSubscriptionById, { subscriptionId });
```

### queries.getSubscriptionByCreemId

Get subscription by CREEM ID.

```typescript
const sub = await ctx.runQuery(api.queries.getSubscriptionByCreemId, {
  creemSubscriptionId: 'sub_123',
});
```

### queries.listSubscriptionsByUser

List subscriptions for a user.

```typescript
const subs = await ctx.runQuery(api.queries.listSubscriptionsByUser, {
  userId: 'user_123',
  status: 'active', // optional
});
```

### queries.listSubscriptionsByEmail

List subscriptions by email.

```typescript
const subs = await ctx.runQuery(api.queries.listSubscriptionsByEmail, {
  email: 'user@example.com',
  status: 'active', // optional
});
```

### queries.listSubscriptionsByProduct

List subscriptions for a specific product.

```typescript
const subs = await ctx.runQuery(api.queries.listSubscriptionsByProduct, {
  productId: 'prod_123',
});
```

### queries.getCheckoutById

Get a checkout by internal Convex ID.

```typescript
const checkout = await ctx.runQuery(api.queries.getCheckoutById, { checkoutId });
```

### queries.getCheckoutByCreemId

Get a checkout by CREEM checkout ID.

```typescript
const checkout = await ctx.runQuery(api.queries.getCheckoutByCreemId, {
  creemCheckoutId: 'chk_123',
});
```

### queries.listCheckoutsByUser

List checkouts for a user.

```typescript
const checkouts = await ctx.runQuery(api.queries.listCheckoutsByUser, {
  userId: 'user_123',
});
```

### queries.getRefundById

Get a refund by internal Convex ID.

```typescript
const refund = await ctx.runQuery(api.queries.getRefundById, { refundId });
```

### queries.listRefundsByPayment

List refunds for a payment.

```typescript
const refunds = await ctx.runQuery(api.queries.listRefundsByPayment, {
  paymentId: 'pay_123',
});
```

### queries.getWebhookEvent

Get a webhook event by ID.

```typescript
const event = await ctx.runQuery(api.queries.getWebhookEvent, { eventId });
```

### queries.listUnprocessedWebhookEvents

List webhook events that haven't been processed yet.

```typescript
const events = await ctx.runQuery(api.queries.listUnprocessedWebhookEvents, {});
```

### queries.listWebhookEventsByType

List webhook events filtered by type.

```typescript
const events = await ctx.runQuery(api.queries.listWebhookEventsByType, {
  eventType: 'payment.succeeded',
});
```

---

## Convex Mutations

All mutations are called via `api.mutations.<name>`:

### mutations.storeProduct

Store a new product in the database.

```typescript
await ctx.runMutation(api.mutations.storeProduct, {
  creemProductId: 'prod_123',
  name: 'Pro Plan',
  price: 2999,
  currency: 'usd',
  active: true,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});
```

### mutations.upsertProductByCreemId

Create or update a product by CREEM ID.

```typescript
await ctx.runMutation(api.mutations.upsertProductByCreemId, {
  creemProductId: 'prod_123',
  name: 'Pro Plan',
  price: 2999,
  currency: 'usd',
  active: true,
  updatedAt: Date.now(),
});
```

### mutations.updateProduct

Update an existing product.

```typescript
await ctx.runMutation(api.mutations.updateProduct, {
  productId,
  name: 'Updated Name',
  price: 3999,
  updatedAt: Date.now(),
});
```

### mutations.storeCheckout

Store a new checkout session.

```typescript
await ctx.runMutation(api.mutations.storeCheckout, {
  creemCheckoutId: 'chk_123',
  productId: 'prod_123',
  status: 'pending',
  checkoutUrl: 'https://...',
  createdAt: Date.now(),
  updatedAt: Date.now(),
});
```

### mutations.updateCheckoutStatus

Update the status of a checkout session.

```typescript
await ctx.runMutation(api.mutations.updateCheckoutStatus, {
  creemCheckoutId: 'chk_123',
  status: 'completed',
  updatedAt: Date.now(),
});
```

### mutations.upsertPayment

Create or update a payment record.

```typescript
await ctx.runMutation(api.mutations.upsertPayment, {
  creemPaymentId: 'pay_123',
  productId: 'prod_123',
  amount: 2999,
  currency: 'usd',
  status: 'succeeded',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  // Optional fields:
  creemCheckoutId: 'chk_123',
  userId: 'user_123',
  email: 'user@example.com',
  paymentMethod: 'card',
  metadata: {},
  customerInfo: {},
  completedAt: Date.now(),
});
```

### mutations.updatePaymentStatusByCreemId

Update payment status by CREEM payment ID.

```typescript
await ctx.runMutation(api.mutations.updatePaymentStatusByCreemId, {
  creemPaymentId: 'pay_123',
  status: 'refunded',
  updatedAt: Date.now(),
});
```

### mutations.upsertSubscription

Create or update a subscription record.

```typescript
await ctx.runMutation(api.mutations.upsertSubscription, {
  creemSubscriptionId: 'sub_123',
  productId: 'prod_123',
  status: 'active',
  currentPeriodStart: Date.now(),
  currentPeriodEnd: Date.now() + 30 * 24 * 3600000,
  cancelAtPeriodEnd: false,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  // Optional fields:
  userId: 'user_123',
  email: 'user@example.com',
  paymentId: 'pay_123',
  canceledAt: undefined,
  trialStart: undefined,
  trialEnd: undefined,
  metadata: {},
});
```

### mutations.updateSubscription

Update an existing subscription.

```typescript
await ctx.runMutation(api.mutations.updateSubscription, {
  subscriptionId,
  status: 'canceled',
  updatedAt: Date.now(),
});
```

### mutations.storeRefund

Store a refund record.

```typescript
await ctx.runMutation(api.mutations.storeRefund, {
  creemRefundId: 'ref_123',
  paymentId: 'pay_123',
  amount: 1000,
  status: 'succeeded',
  createdAt: Date.now(),
  updatedAt: Date.now(),
});
```

### mutations.logWebhookEvent

Log an incoming webhook event.

```typescript
await ctx.runMutation(api.mutations.logWebhookEvent, {
  eventType: 'payment.succeeded',
  payload: { ... },
  receivedAt: Date.now(),
});
```

### mutations.markWebhookProcessed

Mark a webhook event as successfully processed.

```typescript
await ctx.runMutation(api.mutations.markWebhookProcessed, {
  eventId,
  processedAt: Date.now(),
});
```

### mutations.markWebhookError

Mark a webhook event as failed with an error message.

```typescript
await ctx.runMutation(api.mutations.markWebhookError, {
  eventId,
  error: 'Processing failed',
});
```

---

## TypeScript Types

All types are defined in `convex/creemTypes.ts`.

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

### WebhookEventType

```typescript
type WebhookEventType =
  | 'checkout.completed'
  | 'checkout.expired'
  | 'payment.created'
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payment.refunded'
  | 'subscription.created'
  | 'subscription.updated'
  | 'subscription.canceled'
  | 'subscription.paused'
  | 'subscription.resumed';
```

---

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

---

## Best Practices

1. **Always handle errors** in your UI
2. **Show loading states** during async operations
3. **Use real-time hooks** for automatic updates
4. **Verify webhooks** for security
5. **Store metadata** for additional context
6. **Test with CREEM test mode** before production

## Support

- [GitHub Issues](https://github.com/samolubukun/Creem-Convex/issues)
- [Integration Guide](./INTEGRATION_GUIDE.md)
- [Demo Application](./demo)

