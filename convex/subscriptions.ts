"use node";

/**
 * Convex actions for CREEM subscription management
 */

import { action } from './_generated/server';
import { v } from 'convex/values';
import { createCreemClient } from './creemClient';
import { api } from './_generated/api';

/**
 * Get subscription details
 */
export const getSubscription = action({
  args: {
    subscriptionId: v.string(),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.getSubscription(args.subscriptionId);
  },
});

/**
 * List subscriptions for a customer
 */
export const listSubscriptions = action({
  args: {
    customerId: v.optional(v.string()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.listSubscriptions(args.customerId, {
      limit: args.limit,
      offset: args.offset,
    });
  },
});

/**
 * Update subscription settings
 */
export const updateSubscription = action({
  args: {
    subscriptionId: v.string(),
    cancelAtPeriodEnd: v.optional(v.boolean()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const client = createCreemClient();
    const { subscriptionId, ...updates } = args;
    
    // Update in CREEM
    const subscription = await client.updateSubscription(subscriptionId, updates);
    
    // Update in database
    await ctx.runMutation(api.mutations.updateSubscription, {
      creemSubscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      canceledAt: subscription.canceledAt,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      metadata: subscription.metadata,
      updatedAt: subscription.updatedAt,
    });
    
    return subscription;
  },
});

/**
 * Cancel a subscription
 */
export const cancelSubscription = action({
  args: {
    subscriptionId: v.string(),
  },
  handler: async (ctx, args) => {
    const client = createCreemClient();
    
    // Cancel in CREEM
    const subscription = await client.cancelSubscription(args.subscriptionId);
    
    // Update in database
    await ctx.runMutation(api.mutations.updateSubscription, {
      creemSubscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      canceledAt: subscription.canceledAt,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      metadata: subscription.metadata,
      updatedAt: subscription.updatedAt,
    });
    
    return subscription;
  },
});
