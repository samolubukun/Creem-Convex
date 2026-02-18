"use strict";
"use node";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelSubscription = exports.updateSubscription = exports.listSubscriptions = exports.getSubscription = void 0;
/**
 * Convex actions for CREEM subscription management
 */
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
const creemClient_1 = require("./creemClient");
const api_1 = require("./_generated/api");
/**
 * Get subscription details
 */
exports.getSubscription = (0, server_1.action)({
    args: {
        subscriptionId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.getSubscription(args.subscriptionId);
    },
});
/**
 * List subscriptions for a customer
 */
exports.listSubscriptions = (0, server_1.action)({
    args: {
        customerId: values_1.v.optional(values_1.v.string()),
        limit: values_1.v.optional(values_1.v.number()),
        offset: values_1.v.optional(values_1.v.number()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.listSubscriptions(args.customerId, {
            limit: args.limit,
            offset: args.offset,
        });
    },
});
/**
 * Update subscription settings
 */
exports.updateSubscription = (0, server_1.action)({
    args: {
        subscriptionId: values_1.v.string(),
        cancelAtPeriodEnd: values_1.v.optional(values_1.v.boolean()),
        metadata: values_1.v.optional(values_1.v.any()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        const { subscriptionId, ...updates } = args;
        // Update in CREEM
        const subscription = await client.updateSubscription(subscriptionId, updates);
        // Update in database
        await ctx.runMutation(api_1.api.mutations.updateSubscription, {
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
exports.cancelSubscription = (0, server_1.action)({
    args: {
        subscriptionId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        // Cancel in CREEM
        const subscription = await client.cancelSubscription(args.subscriptionId);
        // Update in database
        await ctx.runMutation(api_1.api.mutations.updateSubscription, {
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
