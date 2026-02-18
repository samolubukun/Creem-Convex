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
 * Event types match Creem API: https://docs.creem.io/code/webhooks
 */
async function routeWebhookEvent(
  ctx: ActionCtx,
  eventType: string,
  payload: WebhookEvent
): Promise<void> {
  switch (eventType) {
    case 'checkout.completed':
      await handleCheckoutCompleted(ctx, payload);
      break;

    case 'subscription.active':
    case 'subscription.paid':
    case 'subscription.update':
    case 'subscription.canceled':
    case 'subscription.scheduled_cancel':
    case 'subscription.past_due':
    case 'subscription.expired':
    case 'subscription.trialing':
    case 'subscription.paused':
      await handleSubscriptionEvent(ctx, payload);
      break;

    case 'refund.created':
      await handleRefundEvent(ctx, payload);
      break;

    case 'dispute.created':
      console.warn(`Dispute event received: ${eventType}`, payload);
      break;

    default:
      console.warn(`Unhandled webhook event type: ${eventType}`);
  }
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
 * This is the primary payment event in Creem — creates payment record and updates checkout status
 */
async function handleCheckoutCompleted(ctx: ActionCtx, event: WebhookEvent): Promise<void> {
  const data = event.data;

  // Update checkout status
  if (data.id) {
    await ctx.runMutation(api.mutations.updateCheckoutStatus, {
      creemCheckoutId: data.id,
      status: 'completed',
      updatedAt: data.updated_at ? new Date(data.updated_at).getTime() : Date.now(),
    });
  }

  // Upsert payment if payment data is present
  if (data.order_id || data.amount !== undefined) {
    await ctx.runMutation(api.mutations.upsertPayment, {
      creemPaymentId: data.order_id || data.id,
      creemCheckoutId: data.id,
      productId: data.product_id || data.productId,
      amount: data.amount ?? 0,
      currency: data.currency ?? 'usd',
      status: 'succeeded',
      paymentMethod: data.payment_method,
      customerInfo: data.customer ? {
        name: data.customer.name,
        email: data.customer.email,
        phone: data.customer.phone,
      } : undefined,
      metadata: data.metadata,
      createdAt: data.created_at ? new Date(data.created_at).getTime() : Date.now(),
      updatedAt: data.updated_at ? new Date(data.updated_at).getTime() : Date.now(),
      completedAt: Date.now(),
    });
  }
}
