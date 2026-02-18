"use strict";
/**
 * Convex queries for CREEM integration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.listWebhookEventsByType = exports.listUnprocessedWebhookEvents = exports.getWebhookEvent = exports.listRefundsByPayment = exports.getRefundById = exports.listCheckoutsByUser = exports.getCheckoutByCreemId = exports.getCheckoutById = exports.listSubscriptionsByProduct = exports.listSubscriptionsByEmail = exports.listSubscriptionsByUser = exports.getSubscriptionByCreemId = exports.getSubscriptionById = exports.listPaymentsByStatus = exports.listPaymentsByEmail = exports.listPaymentsByUser = exports.getPaymentByCreemId = exports.getPaymentById = exports.listAllProducts = exports.getProductByCreemId = exports.getProductById = void 0;
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
// Product queries
exports.getProductById = (0, server_1.query)({
    args: { productId: values_1.v.id('products') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.productId);
    },
});
exports.getProductByCreemId = (0, server_1.query)({
    args: { creemProductId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('products')
            .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
            .first();
    },
});
exports.listAllProducts = (0, server_1.query)({
    args: {
        activeOnly: values_1.v.optional(values_1.v.boolean()),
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
exports.getPaymentById = (0, server_1.query)({
    args: { paymentId: values_1.v.id('payments') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.paymentId);
    },
});
exports.getPaymentByCreemId = (0, server_1.query)({
    args: { creemPaymentId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('payments')
            .withIndex('by_creem_payment_id', (q) => q.eq('creemPaymentId', args.creemPaymentId))
            .first();
    },
});
exports.listPaymentsByUser = (0, server_1.query)({
    args: {
        userId: values_1.v.string(),
        status: values_1.v.optional(values_1.v.string()),
    },
    handler: async (ctx, args) => {
        let query = ctx.db
            .query('payments')
            .withIndex('by_user', (q) => q.eq('userId', args.userId));
        const payments = await query.collect();
        if (args.status) {
            return payments.filter(p => p.status === args.status);
        }
        return payments;
    },
});
exports.listPaymentsByEmail = (0, server_1.query)({
    args: {
        email: values_1.v.string(),
        status: values_1.v.optional(values_1.v.string()),
    },
    handler: async (ctx, args) => {
        let query = ctx.db
            .query('payments')
            .withIndex('by_email', (q) => q.eq('email', args.email));
        const payments = await query.collect();
        if (args.status) {
            return payments.filter(p => p.status === args.status);
        }
        return payments;
    },
});
exports.listPaymentsByStatus = (0, server_1.query)({
    args: {
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('processing'), values_1.v.literal('succeeded'), values_1.v.literal('failed'), values_1.v.literal('canceled'), values_1.v.literal('refunded')),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('payments')
            .withIndex('by_status', (q) => q.eq('status', args.status))
            .collect();
    },
});
// Subscription queries
exports.getSubscriptionById = (0, server_1.query)({
    args: { subscriptionId: values_1.v.id('subscriptions') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.subscriptionId);
    },
});
exports.getSubscriptionByCreemId = (0, server_1.query)({
    args: { creemSubscriptionId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('subscriptions')
            .withIndex('by_creem_subscription_id', (q) => q.eq('creemSubscriptionId', args.creemSubscriptionId))
            .first();
    },
});
exports.listSubscriptionsByUser = (0, server_1.query)({
    args: {
        userId: values_1.v.string(),
        status: values_1.v.optional(values_1.v.string()),
    },
    handler: async (ctx, args) => {
        let query = ctx.db
            .query('subscriptions')
            .withIndex('by_user', (q) => q.eq('userId', args.userId));
        const subscriptions = await query.collect();
        if (args.status) {
            return subscriptions.filter(s => s.status === args.status);
        }
        return subscriptions;
    },
});
exports.listSubscriptionsByEmail = (0, server_1.query)({
    args: {
        email: values_1.v.string(),
        status: values_1.v.optional(values_1.v.string()),
    },
    handler: async (ctx, args) => {
        let query = ctx.db
            .query('subscriptions')
            .withIndex('by_email', (q) => q.eq('email', args.email));
        const subscriptions = await query.collect();
        if (args.status) {
            return subscriptions.filter(s => s.status === args.status);
        }
        return subscriptions;
    },
});
exports.listSubscriptionsByProduct = (0, server_1.query)({
    args: { productId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('subscriptions')
            .withIndex('by_product', (q) => q.eq('productId', args.productId))
            .collect();
    },
});
// Checkout queries
exports.getCheckoutById = (0, server_1.query)({
    args: { checkoutId: values_1.v.id('checkoutSessions') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.checkoutId);
    },
});
exports.getCheckoutByCreemId = (0, server_1.query)({
    args: { creemCheckoutId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('checkoutSessions')
            .withIndex('by_creem_checkout_id', (q) => q.eq('creemCheckoutId', args.creemCheckoutId))
            .first();
    },
});
exports.listCheckoutsByUser = (0, server_1.query)({
    args: { userId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('checkoutSessions')
            .withIndex('by_user', (q) => q.eq('userId', args.userId))
            .collect();
    },
});
// Refund queries
exports.getRefundById = (0, server_1.query)({
    args: { refundId: values_1.v.id('refunds') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.refundId);
    },
});
exports.listRefundsByPayment = (0, server_1.query)({
    args: { paymentId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('refunds')
            .withIndex('by_payment', (q) => q.eq('paymentId', args.paymentId))
            .collect();
    },
});
// Webhook event queries
exports.getWebhookEvent = (0, server_1.query)({
    args: { eventId: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('webhookEvents')
            .withIndex('by_creem_event_id', (q) => q.eq('creemEventId', args.eventId))
            .first();
    },
});
exports.listUnprocessedWebhookEvents = (0, server_1.query)({
    args: {},
    handler: async (ctx) => {
        return await ctx.db
            .query('webhookEvents')
            .withIndex('by_processed', (q) => q.eq('processed', false))
            .collect();
    },
});
exports.listWebhookEventsByType = (0, server_1.query)({
    args: { eventType: values_1.v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('webhookEvents')
            .withIndex('by_event_type', (q) => q.eq('eventType', args.eventType))
            .collect();
    },
});
