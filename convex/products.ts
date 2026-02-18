"use node";

/**
 * Convex actions for CREEM product management
 */

import { action } from './_generated/server';
import { v } from 'convex/values';
import { createCreemClient } from './creemClient';
import { api } from './_generated/api';

/**
 * Create a new product in CREEM and store in database
 */
export const createProduct = action({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    price: v.number(),
    currency: v.string(),
    interval: v.optional(v.union(
      v.literal('day'),
      v.literal('week'),
      v.literal('month'),
      v.literal('year'),
      v.literal('one_time')
    )),
    intervalCount: v.optional(v.number()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args): Promise<{ productId: string; creemProductId: string }> => {
    const client = createCreemClient();
    
    // Create product in CREEM
    const product = await client.createProduct(args);
    
    // Store in database
    const productId = await ctx.runMutation(api.mutations.storeProduct, {
      creemProductId: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      currency: product.currency,
      interval: product.interval,
      intervalCount: product.intervalCount,
      metadata: product.metadata,
      active: product.active,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    });
    
    return { productId, creemProductId: product.id };
  },
});

/**
 * Get product from CREEM API
 */
export const getProduct = action({
  args: {
    productId: v.string(),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.getProduct(args.productId);
  },
});

/**
 * List all products from CREEM
 */
export const listProducts = action({
  args: {
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (_ctx, args) => {
    const client = createCreemClient();
    return await client.listProducts(args);
  },
});

/**
 * Update a product and sync with database
 */
export const updateProduct = action({
  args: {
    productId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const client = createCreemClient();
    const { productId, ...updates } = args;
    
    // Update in CREEM
    const product = await client.updateProduct(productId, updates);
    
    // Update in database
    await ctx.runMutation(api.mutations.updateProduct, {
      creemProductId: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      currency: product.currency,
      interval: product.interval,
      intervalCount: product.intervalCount,
      metadata: product.metadata,
      active: product.active,
      updatedAt: product.updatedAt,
    });
    
    return product;
  },
});
