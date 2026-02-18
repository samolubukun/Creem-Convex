/**
 * Convex mutations for CREEM integration
 */

import { mutation } from './_generated/server';
import { v } from 'convex/values';

// Product mutations
export const storeProduct = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('products', args);
  },
});

/**
 * Upsert a product by its CREEM ID (insert or update)
 */
export const upsertProductByCreemId = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('products')
      .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
      .first();

    if (existing) {
      const { creemProductId: _cpId, ...updates } = args;
      await ctx.db.patch(existing._id, updates);
      return existing._id;
    } else {
      return await ctx.db.insert('products', args);
    }
  },
});

export const updateProduct = mutation({
  args: {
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
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db
      .query('products')
      .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
      .first();

    if (!product) {
      throw new Error(`Product ${args.creemProductId} not found`);
    }

    const { creemProductId: _cpId2, ...updates } = args;
    await ctx.db.patch(product._id, updates);
    return product._id;
  },
});

// Checkout mutations
export const storeCheckout = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('checkoutSessions', args);
  },
});

export const updateCheckoutStatus = mutation({
  args: {
    creemCheckoutId: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('completed'),
      v.literal('expired'),
      v.literal('canceled')
    ),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const checkout = await ctx.db
      .query('checkoutSessions')
      .withIndex('by_creem_checkout_id', (q) => q.eq('creemCheckoutId', args.creemCheckoutId))
      .first();

    if (checkout) {
      await ctx.db.patch(checkout._id, {
        status: args.status,
        updatedAt: args.updatedAt,
      });
    }
  },
});

// Payment mutations
export const upsertPayment = mutation({
  args: {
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
    customerInfo: v.optional(v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('payments')
      .withIndex('by_creem_payment_id', (q) => q.eq('creemPaymentId', args.creemPaymentId))
      .first();

    if (existing) {
      const { creemPaymentId: _cpmId, ...updates } = args;
      await ctx.db.patch(existing._id, updates);
      return existing._id;
    } else {
      // Extract email from customerInfo if not provided
      const email = args.email || args.customerInfo?.email;
      return await ctx.db.insert('payments', { ...args, email });
    }
  },
});

export const updatePaymentStatusByCreemId = mutation({
  args: {
    creemPaymentId: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('processing'),
      v.literal('succeeded'),
      v.literal('failed'),
      v.literal('canceled'),
      v.literal('refunded')
    ),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query('payments')
      .withIndex('by_creem_payment_id', (q) => q.eq('creemPaymentId', args.creemPaymentId))
      .first();

    if (payment) {
      await ctx.db.patch(payment._id, {
        status: args.status,
        updatedAt: args.updatedAt,
      });
    }
  },
});

// Subscription mutations
export const upsertSubscription = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('subscriptions')
      .withIndex('by_creem_subscription_id', (q) => 
        q.eq('creemSubscriptionId', args.creemSubscriptionId)
      )
      .first();

    if (existing) {
      const { creemSubscriptionId: _csId, ...updates } = args;
      await ctx.db.patch(existing._id, updates);
      return existing._id;
    } else {
      return await ctx.db.insert('subscriptions', args);
    }
  },
});

export const updateSubscription = mutation({
  args: {
    creemSubscriptionId: v.string(),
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
    metadata: v.optional(v.any()),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const subscription = await ctx.db
      .query('subscriptions')
      .withIndex('by_creem_subscription_id', (q) => 
        q.eq('creemSubscriptionId', args.creemSubscriptionId)
      )
      .first();

    if (subscription) {
      const { creemSubscriptionId: _csId2, ...updates } = args;
      await ctx.db.patch(subscription._id, updates);
    }
  },
});

// Refund mutations
export const storeRefund = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('refunds', args);
  },
});

// Webhook event mutations
export const logWebhookEvent = mutation({
  args: {
    creemEventId: v.string(),
    eventType: v.string(),
    payload: v.any(),
    processed: v.boolean(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('webhookEvents', args);
  },
});

export const markWebhookProcessed = mutation({
  args: {
    creemEventId: v.string(),
    processedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db
      .query('webhookEvents')
      .withIndex('by_creem_event_id', (q) => q.eq('creemEventId', args.creemEventId))
      .first();

    if (event) {
      await ctx.db.patch(event._id, {
        processed: true,
        processedAt: args.processedAt,
      });
    }
  },
});

export const markWebhookError = mutation({
  args: {
    creemEventId: v.string(),
    error: v.string(),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db
      .query('webhookEvents')
      .withIndex('by_creem_event_id', (q) => q.eq('creemEventId', args.creemEventId))
      .first();

    if (event) {
      await ctx.db.patch(event._id, {
        error: args.error,
      });
    }
  },
});
