"use strict";
/**
 * Convex mutations for CREEM integration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.markWebhookError = exports.markWebhookProcessed = exports.logWebhookEvent = exports.storeRefund = exports.updateSubscription = exports.upsertSubscription = exports.updatePaymentStatusByCreemId = exports.upsertPayment = exports.updateCheckoutStatus = exports.storeCheckout = exports.updateProduct = exports.upsertProductByCreemId = exports.storeProduct = void 0;
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
// Product mutations
exports.storeProduct = (0, server_1.mutation)({
    args: {
        creemProductId: values_1.v.string(),
        name: values_1.v.string(),
        description: values_1.v.optional(values_1.v.string()),
        price: values_1.v.number(),
        currency: values_1.v.string(),
        interval: values_1.v.optional(values_1.v.union(values_1.v.literal('day'), values_1.v.literal('week'), values_1.v.literal('month'), values_1.v.literal('year'), values_1.v.literal('one_time'))),
        intervalCount: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
        active: values_1.v.boolean(),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert('products', args);
    },
});
/**
 * Upsert a product by its CREEM ID (insert or update)
 */
exports.upsertProductByCreemId = (0, server_1.mutation)({
    args: {
        creemProductId: values_1.v.string(),
        name: values_1.v.string(),
        description: values_1.v.optional(values_1.v.string()),
        price: values_1.v.number(),
        currency: values_1.v.string(),
        interval: values_1.v.optional(values_1.v.union(values_1.v.literal('day'), values_1.v.literal('week'), values_1.v.literal('month'), values_1.v.literal('year'), values_1.v.literal('one_time'))),
        intervalCount: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
        active: values_1.v.boolean(),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query('products')
            .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
            .first();
        if (existing) {
            const { creemProductId, ...updates } = args;
            await ctx.db.patch(existing._id, updates);
            return existing._id;
        }
        else {
            return await ctx.db.insert('products', args);
        }
    },
});
exports.updateProduct = (0, server_1.mutation)({
    args: {
        creemProductId: values_1.v.string(),
        name: values_1.v.string(),
        description: values_1.v.optional(values_1.v.string()),
        price: values_1.v.number(),
        currency: values_1.v.string(),
        interval: values_1.v.optional(values_1.v.union(values_1.v.literal('day'), values_1.v.literal('week'), values_1.v.literal('month'), values_1.v.literal('year'), values_1.v.literal('one_time'))),
        intervalCount: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
        active: values_1.v.boolean(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        const product = await ctx.db
            .query('products')
            .withIndex('by_creem_id', (q) => q.eq('creemProductId', args.creemProductId))
            .first();
        if (!product) {
            throw new Error(`Product ${args.creemProductId} not found`);
        }
        const { creemProductId, ...updates } = args;
        await ctx.db.patch(product._id, updates);
        return product._id;
    },
});
// Checkout mutations
exports.storeCheckout = (0, server_1.mutation)({
    args: {
        creemCheckoutId: values_1.v.string(),
        userId: values_1.v.optional(values_1.v.string()),
        productId: values_1.v.string(),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('completed'), values_1.v.literal('expired'), values_1.v.literal('canceled')),
        successUrl: values_1.v.string(),
        cancelUrl: values_1.v.string(),
        checkoutUrl: values_1.v.optional(values_1.v.string()),
        metadata: values_1.v.optional(values_1.v.any()),
        expiresAt: values_1.v.number(),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert('checkoutSessions', args);
    },
});
exports.updateCheckoutStatus = (0, server_1.mutation)({
    args: {
        creemCheckoutId: values_1.v.string(),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('completed'), values_1.v.literal('expired'), values_1.v.literal('canceled')),
        updatedAt: values_1.v.number(),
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
exports.upsertPayment = (0, server_1.mutation)({
    args: {
        creemPaymentId: values_1.v.string(),
        creemCheckoutId: values_1.v.optional(values_1.v.string()),
        userId: values_1.v.optional(values_1.v.string()),
        email: values_1.v.optional(values_1.v.string()),
        productId: values_1.v.string(),
        amount: values_1.v.number(),
        currency: values_1.v.string(),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('processing'), values_1.v.literal('succeeded'), values_1.v.literal('failed'), values_1.v.literal('canceled'), values_1.v.literal('refunded')),
        paymentMethod: values_1.v.optional(values_1.v.string()),
        metadata: values_1.v.optional(values_1.v.any()),
        customerInfo: values_1.v.optional(values_1.v.any()),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
        completedAt: values_1.v.optional(values_1.v.number()),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query('payments')
            .withIndex('by_creem_payment_id', (q) => q.eq('creemPaymentId', args.creemPaymentId))
            .first();
        if (existing) {
            const { creemPaymentId, ...updates } = args;
            await ctx.db.patch(existing._id, updates);
            return existing._id;
        }
        else {
            // Extract email from customerInfo if not provided
            const email = args.email || args.customerInfo?.email;
            return await ctx.db.insert('payments', { ...args, email });
        }
    },
});
exports.updatePaymentStatusByCreemId = (0, server_1.mutation)({
    args: {
        creemPaymentId: values_1.v.string(),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('processing'), values_1.v.literal('succeeded'), values_1.v.literal('failed'), values_1.v.literal('canceled'), values_1.v.literal('refunded')),
        updatedAt: values_1.v.number(),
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
exports.upsertSubscription = (0, server_1.mutation)({
    args: {
        creemSubscriptionId: values_1.v.string(),
        userId: values_1.v.optional(values_1.v.string()),
        email: values_1.v.optional(values_1.v.string()),
        productId: values_1.v.string(),
        paymentId: values_1.v.optional(values_1.v.string()),
        status: values_1.v.union(values_1.v.literal('active'), values_1.v.literal('past_due'), values_1.v.literal('canceled'), values_1.v.literal('paused'), values_1.v.literal('trialing')),
        currentPeriodStart: values_1.v.number(),
        currentPeriodEnd: values_1.v.number(),
        canceledAt: values_1.v.optional(values_1.v.number()),
        cancelAtPeriodEnd: values_1.v.boolean(),
        trialStart: values_1.v.optional(values_1.v.number()),
        trialEnd: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query('subscriptions')
            .withIndex('by_creem_subscription_id', (q) => q.eq('creemSubscriptionId', args.creemSubscriptionId))
            .first();
        if (existing) {
            const { creemSubscriptionId, ...updates } = args;
            await ctx.db.patch(existing._id, updates);
            return existing._id;
        }
        else {
            return await ctx.db.insert('subscriptions', args);
        }
    },
});
exports.updateSubscription = (0, server_1.mutation)({
    args: {
        creemSubscriptionId: values_1.v.string(),
        status: values_1.v.union(values_1.v.literal('active'), values_1.v.literal('past_due'), values_1.v.literal('canceled'), values_1.v.literal('paused'), values_1.v.literal('trialing')),
        currentPeriodStart: values_1.v.number(),
        currentPeriodEnd: values_1.v.number(),
        canceledAt: values_1.v.optional(values_1.v.number()),
        cancelAtPeriodEnd: values_1.v.boolean(),
        metadata: values_1.v.optional(values_1.v.any()),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        const subscription = await ctx.db
            .query('subscriptions')
            .withIndex('by_creem_subscription_id', (q) => q.eq('creemSubscriptionId', args.creemSubscriptionId))
            .first();
        if (subscription) {
            const { creemSubscriptionId, ...updates } = args;
            await ctx.db.patch(subscription._id, updates);
        }
    },
});
// Refund mutations
exports.storeRefund = (0, server_1.mutation)({
    args: {
        creemRefundId: values_1.v.string(),
        paymentId: values_1.v.string(),
        amount: values_1.v.number(),
        currency: values_1.v.string(),
        reason: values_1.v.optional(values_1.v.string()),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('succeeded'), values_1.v.literal('failed'), values_1.v.literal('canceled')),
        metadata: values_1.v.optional(values_1.v.any()),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert('refunds', args);
    },
});
// Webhook event mutations
exports.logWebhookEvent = (0, server_1.mutation)({
    args: {
        creemEventId: values_1.v.string(),
        eventType: values_1.v.string(),
        payload: values_1.v.any(),
        processed: values_1.v.boolean(),
        createdAt: values_1.v.number(),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert('webhookEvents', args);
    },
});
exports.markWebhookProcessed = (0, server_1.mutation)({
    args: {
        creemEventId: values_1.v.string(),
        processedAt: values_1.v.number(),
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
exports.markWebhookError = (0, server_1.mutation)({
    args: {
        creemEventId: values_1.v.string(),
        error: values_1.v.string(),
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
