"use node";

/**
 * Webhook event processing actions
 */

import { action, ActionCtx } from './_generated/server';
import { v } from 'convex/values';
import { api } from './_generated/api';
import { WebhookEvent } from './creemTypes';

/**
 * Process a webhook event
 * This handles idempotency and routes events to appropriate handlers
 */
export const processWebhookEvent = action({
  args: {
    eventId: v.string(),
    eventType: v.string(),
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    // Check if event was already processed (idempotency)
    const existing = await ctx.runQuery(api.queries.getWebhookEvent, {
      eventId: args.eventId,
    });

    if (existing?.processed) {
      console.log(`Event ${args.eventId} already processed, skipping`);
      return { skipped: true, reason: 'already_processed' };
    }

    // Log the event
    await ctx.runMutation(api.mutations.logWebhookEvent, {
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
      await ctx.runMutation(api.mutations.markWebhookProcessed, {
        creemEventId: args.eventId,
        processedAt: Date.now(),
      });

      return { success: true };
    } catch (error) {
      // Log error
      await ctx.runMutation(api.mutations.markWebhookError, {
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
async function routeWebhookEvent(
  ctx: ActionCtx,
  eventType: string,
  payload: WebhookEvent
): Promise<void> {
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
async function handlePaymentEvent(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const payment = event.data;

  await ctx.runMutation(api.mutations.upsertPayment, {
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
async function handleRefundEvent(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const refund = event.data;

  await ctx.runMutation(api.mutations.storeRefund, {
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
  await ctx.runMutation(api.mutations.updatePaymentStatusByCreemId, {
    creemPaymentId: refund.paymentId,
    status: 'refunded',
    updatedAt: Date.now(),
  });
}

/**
 * Handle subscription events
 */
async function handleSubscriptionEvent(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const subscription = event.data;

  await ctx.runMutation(api.mutations.upsertSubscription, {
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
async function handleCheckoutCompleted(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const checkout = event.data;

  await ctx.runMutation(api.mutations.updateCheckoutStatus, {
    creemCheckoutId: checkout.id,
    status: 'completed',
    updatedAt: checkout.updatedAt,
  });
}

/**
 * Handle checkout expired events
 */
async function handleCheckoutExpired(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const checkout = event.data;

  await ctx.runMutation(api.mutations.updateCheckoutStatus, {
    creemCheckoutId: checkout.id,
    status: 'expired',
    updatedAt: checkout.updatedAt,
  });
}
