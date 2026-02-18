/**
 * Convex queries for CREEM integration
 */

import { query } from './_generated/server';
import { v } from 'convex/values';

// Product queries
export const getProductById = query({
  args: { productId: v.id('products') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.productId);
  },
});

export const getProductByCreemId = query({
  args: { creemProductId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('products')
      .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
      .first();
  },
});

export const listAllProducts = query({
  args: {
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    if (args.activeOnly) {
      return await ctx.db
        .query('products')
        .withIndex('by_active', (q) => q.eq('active', true))
        .collect();
    }
    
    return await ctx.db.query('products').collect();
  },
});

// Payment queries
export const getPaymentById = query({
  args: { paymentId: v.id('payments') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.paymentId);
  },
});

export const getPaymentByCreemId = query({
  args: { creemPaymentId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('payments')
      .withIndex('by_creem_payment_id', (q) => q.eq('creemPaymentId', args.creemPaymentId))
      .first();
  },
});

export const listPaymentsByUser = query({
  args: {
    userId: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query('payments')
      .withIndex('by_user', (q) => q.eq('userId', args.userId));

    const payments = await query.collect();

    if (args.status) {
      return payments.filter(p => p.status === args.status);
    }

    return payments;
  },
});

export const listPaymentsByEmail = query({
  args: {
    email: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query('payments')
      .withIndex('by_email', (q) => q.eq('email', args.email));

    const payments = await query.collect();

    if (args.status) {
      return payments.filter(p => p.status === args.status);
    }

    return payments;
  },
});

export const listPaymentsByStatus = query({
  args: {
    status: v.union(
      v.literal('pending'),
      v.literal('processing'),
      v.literal('succeeded'),
      v.literal('failed'),
      v.literal('canceled'),
      v.literal('refunded')
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('payments')
      .withIndex('by_status', (q) => q.eq('status', args.status))
      .collect();
  },
});

// Subscription queries
export const getSubscriptionById = query({
  args: { subscriptionId: v.id('subscriptions') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.subscriptionId);
  },
});

export const getSubscriptionByCreemId = query({
  args: { creemSubscriptionId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('subscriptions')
      .withIndex('by_creem_subscription_id', (q) => 
        q.eq('creemSubscriptionId', args.creemSubscriptionId)
      )
      .first();
  },
});

export const listSubscriptionsByUser = query({
  args: {
    userId: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query('subscriptions')
      .withIndex('by_user', (q) => q.eq('userId', args.userId));

    const subscriptions = await query.collect();

    if (args.status) {
      return subscriptions.filter(s => s.status === args.status);
    }

    return subscriptions;
  },
});

export const listSubscriptionsByEmail = query({
  args: {
    email: v.string(),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const query = ctx.db
      .query('subscriptions')
      .withIndex('by_email', (q) => q.eq('email', args.email));

    const subscriptions = await query.collect();

    if (args.status) {
      return subscriptions.filter(s => s.status === args.status);
    }

    return subscriptions;
  },
});

export const listSubscriptionsByProduct = query({
  args: { productId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('subscriptions')
      .withIndex('by_product', (q) => q.eq('productId', args.productId))
      .collect();
  },
});

// Checkout queries
export const getCheckoutById = query({
  args: { checkoutId: v.id('checkoutSessions') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.checkoutId);
  },
});

export const getCheckoutByCreemId = query({
  args: { creemCheckoutId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('checkoutSessions')
      .withIndex('by_creem_checkout_id', (q) => q.eq('creemCheckoutId', args.creemCheckoutId))
      .first();
  },
});

export const listCheckoutsByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('checkoutSessions')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .collect();
  },
});

// Refund queries
export const getRefundById = query({
  args: { refundId: v.id('refunds') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.refundId);
  },
});

export const listRefundsByPayment = query({
  args: { paymentId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('refunds')
      .withIndex('by_payment', (q) => q.eq('paymentId', args.paymentId))
      .collect();
  },
});

// Webhook event queries
export const getWebhookEvent = query({
  args: { eventId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('webhookEvents')
      .withIndex('by_creem_event_id', (q) => q.eq('creemEventId', args.eventId))
      .first();
  },
});

export const listUnprocessedWebhookEvents = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query('webhookEvents')
      .withIndex('by_processed', (q) => q.eq('processed', false))
      .collect();
  },
});

export const listWebhookEventsByType = query({
  args: { eventType: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('webhookEvents')
      .withIndex('by_event_type', (q) => q.eq('eventType', args.eventType))
      .collect();
  },
});
