"use strict";
"use node";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRefund = exports.createRefund = exports.listPayments = exports.getPayment = exports.getCheckout = exports.createCheckout = void 0;
/**
 * Convex actions for CREEM checkout and payment processing
 */
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
const creemClient_1 = require("./creemClient");
const api_1 = require("./_generated/api");
/**
 * Create a checkout session
 */
exports.createCheckout = (0, server_1.action)({
    args: {
        productId: values_1.v.string(),
        successUrl: values_1.v.string(),
        cancelUrl: values_1.v.string(),
        userId: values_1.v.optional(values_1.v.string()),
        customerEmail: values_1.v.optional(values_1.v.string()),
        metadata: values_1.v.optional(values_1.v.any()),
        expiresInMinutes: values_1.v.optional(values_1.v.number()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        // Create checkout session in CREEM
        const checkout = await client.createCheckout({
            productId: args.productId,
            successUrl: args.successUrl,
            cancelUrl: args.cancelUrl,
            customerEmail: args.customerEmail,
            metadata: args.metadata,
            expiresInMinutes: args.expiresInMinutes,
        });
        // Store in database
        await ctx.runMutation(api_1.api.mutations.storeCheckout, {
            creemCheckoutId: checkout.id,
            userId: args.userId,
            productId: args.productId,
            status: checkout.status,
            successUrl: args.successUrl,
            cancelUrl: args.cancelUrl,
            checkoutUrl: checkout.url,
            metadata: args.metadata,
            expiresAt: checkout.expiresAt,
            createdAt: checkout.createdAt,
            updatedAt: checkout.updatedAt,
        });
        return {
            checkoutId: checkout.id,
            checkoutUrl: checkout.url,
        };
    },
});
/**
 * Get checkout session details
 */
exports.getCheckout = (0, server_1.action)({
    args: {
        checkoutId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.getCheckout(args.checkoutId);
    },
});
/**
 * Get payment details
 */
exports.getPayment = (0, server_1.action)({
    args: {
        paymentId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.getPayment(args.paymentId);
    },
});
/**
 * List payments
 */
exports.listPayments = (0, server_1.action)({
    args: {
        limit: values_1.v.optional(values_1.v.number()),
        offset: values_1.v.optional(values_1.v.number()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.listPayments(args);
    },
});
/**
 * Create a refund
 */
exports.createRefund = (0, server_1.action)({
    args: {
        paymentId: values_1.v.string(),
        amount: values_1.v.optional(values_1.v.number()),
        reason: values_1.v.optional(values_1.v.string()),
        metadata: values_1.v.optional(values_1.v.any()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        // Create refund in CREEM
        const refund = await client.createRefund(args);
        // Store in database
        await ctx.runMutation(api_1.api.mutations.storeRefund, {
            creemRefundId: refund.id,
            paymentId: args.paymentId,
            amount: refund.amount,
            currency: refund.currency,
            reason: args.reason,
            status: refund.status,
            metadata: args.metadata,
            createdAt: refund.createdAt,
            updatedAt: refund.updatedAt,
        });
        return refund;
    },
});
/**
 * Get refund details
 */
exports.getRefund = (0, server_1.action)({
    args: {
        refundId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.getRefund(args.refundId);
    },
});
