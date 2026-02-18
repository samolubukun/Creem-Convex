import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

/**
 * Database schema for CREEM payment integration
 * 
 * This schema stores payment and subscription state with real-time reactivity
 */
export default defineSchema({
  // Products catalog
  products: defineTable({
    creemProductId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    currency: v.string(),
    interval: v.optional(v.union(
      v.literal('day'),
      v.literal('week'),
      v.literal('month'),
      v.literal('year'),
      v.literal('one_time')
    )),
    intervalCount: v.optional(v.number()),
    metadata: v.optional(v.any()),
    active: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_creem_id', ['creemProductId'])
    .index('by_active', ['active']),

  // Payment records
  payments: defineTable({
    creemPaymentId: v.string(),
    creemCheckoutId: v.optional(v.string()),
    userId: v.optional(v.string()),
    email: v.optional(v.string()),
    productId: v.string(),
    amount: v.number(),
    currency: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('processing'),
      v.literal('succeeded'),
      v.literal('failed'),
      v.literal('canceled'),
      v.literal('refunded')
    ),
    paymentMethod: v.optional(v.string()),
    metadata: v.optional(v.any()),
    customerInfo: v.optional(v.object({
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      phone: v.optional(v.string()),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index('by_creem_payment_id', ['creemPaymentId'])
    .index('by_creem_checkout_id', ['creemCheckoutId'])
    .index('by_user', ['userId'])
    .index('by_email', ['email'])
    .index('by_status', ['status'])
    .searchIndex('search_email', {
      searchField: 'email',
      filterFields: ['status'],
    }),

  // Subscriptions
  subscriptions: defineTable({
    creemSubscriptionId: v.string(),
    userId: v.optional(v.string()),
    email: v.optional(v.string()),
    productId: v.string(),
    paymentId: v.optional(v.string()),
    status: v.union(
      v.literal('active'),
      v.literal('past_due'),
      v.literal('canceled'),
      v.literal('paused'),
      v.literal('trialing')
    ),
    currentPeriodStart: v.number(),
    currentPeriodEnd: v.number(),
    canceledAt: v.optional(v.number()),
    cancelAtPeriodEnd: v.boolean(),
    trialStart: v.optional(v.number()),
    trialEnd: v.optional(v.number()),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_creem_subscription_id', ['creemSubscriptionId'])
    .index('by_user', ['userId'])
    .index('by_email', ['email'])
    .index('by_status', ['status'])
    .index('by_product', ['productId']),

  // Webhook event log for debugging and idempotency
  webhookEvents: defineTable({
    creemEventId: v.string(),
    eventType: v.string(),
    processed: v.boolean(),
    payload: v.any(),
    error: v.optional(v.string()),
    createdAt: v.number(),
    processedAt: v.optional(v.number()),
  })
    .index('by_creem_event_id', ['creemEventId'])
    .index('by_processed', ['processed'])
    .index('by_event_type', ['eventType']),

  // Checkout sessions
  checkoutSessions: defineTable({
    creemCheckoutId: v.string(),
    userId: v.optional(v.string()),
    productId: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('completed'),
      v.literal('expired'),
      v.literal('canceled')
    ),
    successUrl: v.string(),
    cancelUrl: v.string(),
    checkoutUrl: v.optional(v.string()),
    metadata: v.optional(v.any()),
    expiresAt: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_creem_checkout_id', ['creemCheckoutId'])
    .index('by_user', ['userId'])
    .index('by_status', ['status']),

  // Refunds
  refunds: defineTable({
    creemRefundId: v.string(),
    paymentId: v.string(),
    amount: v.number(),
    currency: v.string(),
    reason: v.optional(v.string()),
    status: v.union(
      v.literal('pending'),
      v.literal('succeeded'),
      v.literal('failed'),
      v.literal('canceled')
    ),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_creem_refund_id', ['creemRefundId'])
    .index('by_payment', ['paymentId'])
    .index('by_status', ['status']),
});
