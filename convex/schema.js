"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const server_1 = require("convex/server");
const values_1 = require("convex/values");
/**
 * Database schema for CREEM payment integration
 *
 * This schema stores payment and subscription state with real-time reactivity
 */
exports.default = (0, server_1.defineSchema)({
    // Products catalog
    products: (0, server_1.defineTable)({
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
    })
        .index('by_creem_id', ['creemProductId'])
        .index('by_active', ['active']),
    // Payment records
    payments: (0, server_1.defineTable)({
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
        customerInfo: values_1.v.optional(values_1.v.object({
            name: values_1.v.optional(values_1.v.string()),
            email: values_1.v.optional(values_1.v.string()),
            phone: values_1.v.optional(values_1.v.string()),
        })),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
        completedAt: values_1.v.optional(values_1.v.number()),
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
    subscriptions: (0, server_1.defineTable)({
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
    })
        .index('by_creem_subscription_id', ['creemSubscriptionId'])
        .index('by_user', ['userId'])
        .index('by_email', ['email'])
        .index('by_status', ['status'])
        .index('by_product', ['productId']),
    // Webhook event log for debugging and idempotency
    webhookEvents: (0, server_1.defineTable)({
        creemEventId: values_1.v.string(),
        eventType: values_1.v.string(),
        processed: values_1.v.boolean(),
        payload: values_1.v.any(),
        error: values_1.v.optional(values_1.v.string()),
        createdAt: values_1.v.number(),
        processedAt: values_1.v.optional(values_1.v.number()),
    })
        .index('by_creem_event_id', ['creemEventId'])
        .index('by_processed', ['processed'])
        .index('by_event_type', ['eventType']),
    // Checkout sessions
    checkoutSessions: (0, server_1.defineTable)({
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
    })
        .index('by_creem_checkout_id', ['creemCheckoutId'])
        .index('by_user', ['userId'])
        .index('by_status', ['status']),
    // Refunds
    refunds: (0, server_1.defineTable)({
        creemRefundId: values_1.v.string(),
        paymentId: values_1.v.string(),
        amount: values_1.v.number(),
        currency: values_1.v.string(),
        reason: values_1.v.optional(values_1.v.string()),
        status: values_1.v.union(values_1.v.literal('pending'), values_1.v.literal('succeeded'), values_1.v.literal('failed'), values_1.v.literal('canceled')),
        metadata: values_1.v.optional(values_1.v.any()),
        createdAt: values_1.v.number(),
        updatedAt: values_1.v.number(),
    })
        .index('by_creem_refund_id', ['creemRefundId'])
        .index('by_payment', ['paymentId'])
        .index('by_status', ['status']),
});
