"use strict";
"use node";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Convex action to synchronize products from the CREEM API
 * Run with: npx convex run syncProducts
 */
const server_1 = require("./_generated/server");
const api_1 = require("./_generated/api");
const creemClient_1 = require("./creemClient");
exports.default = (0, server_1.action)({
    args: {},
    handler: async (ctx) => {
        console.log('🔄 Starting CREEM product synchronization...');
        const client = (0, creemClient_1.createCreemClient)();
        try {
            // 1. Fetch all products from CREEM
            const response = await client.listProducts();
            const products = response.data;
            console.log(`📡 Fetched ${products.length} products from CREEM API.`);
            let syncedCount = 0;
            // 2. Upsert each product into the Convex database
            for (const product of products) {
                await ctx.runMutation(api_1.api.mutations.upsertProductByCreemId, {
                    creemProductId: product.id,
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    currency: product.currency.toLowerCase(),
                    interval: product.interval,
                    intervalCount: product.intervalCount,
                    metadata: product.metadata || {},
                    active: product.active,
                    createdAt: product.createdAt,
                    updatedAt: product.updatedAt,
                });
                syncedCount++;
                console.log(`✅ Synced: ${product.name} (${product.id})`);
            }
            console.log(`🎉 Synchronization complete. Total synced: ${syncedCount}`);
            return {
                success: true,
                count: syncedCount,
            };
        }
        catch (error) {
            console.error('❌ Error during product synchronization:', error);
            throw error;
        }
    },
});
