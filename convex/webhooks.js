"use strict";
"use node";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processWebhookEvent = void 0;
/**
 * Webhook event processing actions
 */
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
const api_1 = require("./_generated/api");
/**
 * Process a webhook event
 * This handles idempotency and routes events to appropriate handlers
 */
exports.processWebhookEvent = (0, server_1.action)({
    args: {
        eventId: values_1.v.string(),
        eventType: values_1.v.string(),
        payload: values_1.v.any(),
    },
    handler: async (ctx, args) => {
        // Check if event was already processed (idempotency)
        const existing = await ctx.runQuery(api_1.api.queries.getWebhookEvent, {
            eventId: args.eventId,
        });
        if (existing?.processed) {
            console.log(`Event ${args.eventId} already processed, skipping`);
            return { skipped: true, reason: 'already_processed' };
        }
        // Log the event
        await ctx.runMutation(api_1.api.mutations.logWebhookEvent, {
            creemEventId: args.eventId,
            eventType: args.eventType,
            payload: args.payload,
            processed: false,
            createdAt: Date.now(),
        });
        try {
            // Route to appropriate handler based on event type
            await routeWebhookEvent(ctx, args.eventType, args.payload);
            // Mark as processed
            await ctx.runMutation(api_1.api.mutations.markWebhookProcessed, {
                creemEventId: args.eventId,
                processedAt: Date.now(),
            });
            return { success: true };
        }
        catch (error) {
            // Log error
            await ctx.runMutation(api_1.api.mutations.markWebhookError, {
                creemEventId: args.eventId,
                error: error instanceof Error ? error.message : 'Unknown error',
            });
            throw error;
        }
    },
});
/**
 * Route webhook events to appropriate handlers
 */
async function routeWebhookEvent(ctx, eventType, payload) {
    switch (eventType) {
        case 'payment.created':
        case 'payment.succeeded':
        case 'payment.failed':
            await handlePaymentEvent(ctx, payload);
            break;
        case 'payment.refunded':
            await handleRefundEvent(ctx, payload);
            break;
        case 'subscription.created':
        case 'subscription.updated':
        case 'subscription.canceled':
        case 'subscription.paused':
        case 'subscription.resumed':
            await handleSubscriptionEvent(ctx, payload);
            break;
        case 'checkout.completed':
            await handleCheckoutCompleted(ctx, payload);
            break;
        case 'checkout.expired':
            await handleCheckoutExpired(ctx, payload);
            break;
        default:
            console.warn(`Unhandled webhook event type: ${eventType}`);
    }
}
/**
 * Handle payment events
 */
async function handlePaymentEvent(ctx, event) {
    const payment = event.data;
    await ctx.runMutation(api_1.api.mutations.upsertPayment, {
        creemPaymentId: payment.id,
        creemCheckoutId: payment.checkoutId,
        productId: payment.productId,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        customerInfo: payment.customerInfo,
        metadata: payment.metadata,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
        completedAt: payment.completedAt,
    });
}
/**
 * Handle refund events
 */
async function handleRefundEvent(ctx, event) {
    const refund = event.data;
    await ctx.runMutation(api_1.api.mutations.storeRefund, {
        creemRefundId: refund.id,
        paymentId: refund.paymentId,
        amount: refund.amount,
        currency: refund.currency,
        reason: refund.reason,
        status: refund.status,
        metadata: refund.metadata,
        createdAt: refund.createdAt,
        updatedAt: refund.updatedAt,
    });
    // Update payment status to refunded
    await ctx.runMutation(api_1.api.mutations.updatePaymentStatusByCreemId, {
        creemPaymentId: refund.paymentId,
        status: 'refunded',
        updatedAt: Date.now(),
    });
}
/**
 * Handle subscription events
 */
async function handleSubscriptionEvent(ctx, event) {
    const subscription = event.data;
    await ctx.runMutation(api_1.api.mutations.upsertSubscription, {
        creemSubscriptionId: subscription.id,
        productId: subscription.productId,
        paymentId: subscription.paymentId,
        status: subscription.status,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        canceledAt: subscription.canceledAt,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        trialStart: subscription.trialStart,
        trialEnd: subscription.trialEnd,
        metadata: subscription.metadata,
        createdAt: subscription.createdAt,
        updatedAt: subscription.updatedAt,
    });
}
/**
 * Handle checkout completed events
 */
async function handleCheckoutCompleted(ctx, event) {
    const checkout = event.data;
    await ctx.runMutation(api_1.api.mutations.updateCheckoutStatus, {
        creemCheckoutId: checkout.id,
        status: 'completed',
        updatedAt: checkout.updatedAt,
    });
}
/**
 * Handle checkout expired events
 */
async function handleCheckoutExpired(ctx, event) {
    const checkout = event.data;
    await ctx.runMutation(api_1.api.mutations.updateCheckoutStatus, {
        creemCheckoutId: checkout.id,
        status: 'expired',
        updatedAt: checkout.updatedAt,
    });
}
