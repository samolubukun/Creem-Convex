"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearProducts = void 0;
const server_1 = require("./_generated/server");
/**
 * Clear all products from the database.
 * Run: npx convex run clearData:clearProducts
 */
exports.clearProducts = (0, server_1.mutation)({
    args: {},
    handler: async (ctx) => {
        const products = await ctx.db.query("products").collect();
        for (const product of products) {
            await ctx.db.delete(product._id);
        }
        return { deleted: products.length };
    },
});
