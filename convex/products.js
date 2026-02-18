"use strict";
"use node";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProduct = exports.listProducts = exports.getProduct = exports.createProduct = void 0;
/**
 * Convex actions for CREEM product management
 */
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
const creemClient_1 = require("./creemClient");
const api_1 = require("./_generated/api");
/**
 * Create a new product in CREEM and store in database
 */
exports.createProduct = (0, server_1.action)({
    args: {
        name: values_1.v.string(),
        description: values_1.v.optional(values_1.v.string()),
        price: values_1.v.number(),
        currency: values_1.v.string(),
        interval: values_1.v.optional(values_1.v.union(values_1.v.literal('day'), values_1.v.literal('week'), values_1.v.literal('month'), values_1.v.literal('year'), values_1.v.literal('one_time'))),
        intervalCount: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
    },
    handler: async (ctx, args) => {
        console.log('Creating product with args:', JSON.stringify(args, null, 2));
        const apiKey = process.env.CREEM_API_KEY;
        if (!apiKey) {
            throw new Error(`DEBUG: CREEM_API_KEY is MISSING in environment. Args: ${JSON.stringify(args)}`);
        }
        const client = (0, creemClient_1.createCreemClient)();
        try {
            // Create product in CREEM
            const product = await client.createProduct(args);
            // Store in database
            const productId = await ctx.runMutation(api_1.api.mutations.storeProduct, {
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
        }
        catch (error) {
            if (error instanceof Error && error.name === 'CreemError') {
                const creemError = error;
                const detailStr = JSON.stringify({
                    message: creemError.message,
                    code: creemError.code,
                    statusCode: creemError.statusCode,
                    details: creemError.details
                });
                throw new Error(`CREEM_API_ERROR_DETAIL: ${detailStr}`);
            }
            throw error;
        }
    },
});
/**
 * Get product from CREEM API
 */
exports.getProduct = (0, server_1.action)({
    args: {
        productId: values_1.v.string(),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.getProduct(args.productId);
    },
});
/**
 * List all products from CREEM
 */
exports.listProducts = (0, server_1.action)({
    args: {
        limit: values_1.v.optional(values_1.v.number()),
        offset: values_1.v.optional(values_1.v.number()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        return await client.listProducts(args);
    },
});
/**
 * Update a product and sync with database
 */
exports.updateProduct = (0, server_1.action)({
    args: {
        productId: values_1.v.string(),
        name: values_1.v.optional(values_1.v.string()),
        description: values_1.v.optional(values_1.v.string()),
        price: values_1.v.optional(values_1.v.number()),
        metadata: values_1.v.optional(values_1.v.any()),
    },
    handler: async (ctx, args) => {
        const client = (0, creemClient_1.createCreemClient)();
        const { productId, ...updates } = args;
        // Update in CREEM
        const product = await client.updateProduct(productId, updates);
        // Update in database
        await ctx.runMutation(api_1.api.mutations.updateProduct, {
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
