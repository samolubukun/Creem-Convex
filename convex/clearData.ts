import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Clear all products from the database.
 * Run: npx convex run clearData:clearProducts
 */
export const clearProducts = mutation({
    args: {},
    handler: async (ctx) => {
        const products = await ctx.db.query("products").collect();
        for (const product of products) {
            await ctx.db.delete(product._id);
        }
        return { deleted: products.length };
    },
});

/**
 * Delete a payment by its Creem payment ID.
 * Run: npx convex run clearData:deletePaymentByCreemId '{"creemPaymentId":"xxx"}'
 */
export const deletePaymentByCreemId = mutation({
    args: { creemPaymentId: v.string() },
    handler: async (ctx, args) => {
        const payment = await ctx.db
            .query("payments")
            .withIndex("by_creem_payment_id", (q) => q.eq("creemPaymentId", args.creemPaymentId))
            .first();
        if (!payment) {
            return { deleted: false, message: "Payment not found" };
        }
        await ctx.db.delete(payment._id);
        return { deleted: true, id: payment._id, creemPaymentId: payment.creemPaymentId };
    },
});
