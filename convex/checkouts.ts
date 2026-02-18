"use node";

/**
 * Convex actions for CREEM checkout and payment processing
 */

import { action } from './_generated/server';
import { v } from 'convex/values';
import { createCreemClient } from './creemClient';
import { api } from './_generated/api';

/**
 * Create a checkout session
 */
export const createCheckout = action({
  args: {
    productId: v.string(),
    successUrl: v.string(),
    cancelUrl: v.optional(v.string()),
    userId: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    requestId: v.optional(v.string()),
    discountCode: v.optional(v.string()),
    units: v.optional(v.number()),
    metadata: v.optional(v.any()),
    expiresInMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const client = createCreemClient();
    
    // Create checkout session in CREEM
    const checkout = await client.createCheckout({
      productId: args.productId,
      successUrl: args.successUrl,
      cancelUrl: args.cancelUrl,
      customerEmail: args.customerEmail,
      requestId: args.requestId,
      discountCode: args.discountCode,
      units: args.units,
      metadata: args.metadata,
      expiresInMinutes: args.expiresInMinutes,
    });
    
    // Store in database
    await ctx.runMutation(api.mutations.storeCheckout, {
      creemCheckoutId: checkout.id,
      userId: args.userId,
      productId: args.productId,
      status: checkout.status,
      successUrl: args.successUrl,
      cancelUrl: args.cancelUrl ?? args.successUrl,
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
export const getCheckout = action({
  args: {
    checkoutId: v.string(),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.getCheckout(args.checkoutId);
  },
});

/**
 * Get payment details
 */
export const getPayment = action({
  args: {
    paymentId: v.string(),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.getPayment(args.paymentId);
  },
});

/**
 * List payments
 */
export const listPayments = action({
  args: {
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.listPayments(args);
  },
});

/**
 * Create a refund
 */
export const createRefund = action({
  args: {
    paymentId: v.string(),
    amount: v.optional(v.number()),
    reason: v.optional(v.string()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const client = createCreemClient();
    
    // Create refund in CREEM
    const refund = await client.createRefund(args);
    
    // Store in database
    await ctx.runMutation(api.mutations.storeRefund, {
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
export const getRefund = action({
  args: {
    refundId: v.string(),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.getRefund(args.refundId);
  },
});
