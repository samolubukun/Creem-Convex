"use strict";
// Simple script to insert mock products via Convex CLI
// Save this as an action and run it
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedMock = void 0;
const server_1 = require("./_generated/server");
const api_1 = require("./_generated/api");
exports.seedMock = (0, server_1.action)({
    args: {},
    handler: async (ctx) => {
        console.log('🌱 Seeding mock products...');
        const interval = 'month';
        const products = [
            {
                creemProductId: 'prod_mock_starter',
                name: 'Starter Plan',
                description: 'Perfect for individuals just getting started',
                price: 999,
                currency: 'usd',
                interval,
                intervalCount: 1,
                metadata: {
                    features: ['5 projects', 'Basic support', '1GB storage'],
                    popular: false,
                },
                active: true,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
            {
                creemProductId: 'prod_mock_pro',
                name: 'Pro Plan',
                description: 'For professionals who need more power',
                price: 2999,
                currency: 'usd',
                interval,
                intervalCount: 1,
                metadata: {
                    features: ['Unlimited projects', 'Priority support', '10GB storage'],
                    popular: true,
                },
                active: true,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
            {
                creemProductId: 'prod_mock_enterprise',
                name: 'Enterprise Plan',
                description: 'For teams and organizations',
                price: 9999,
                currency: 'usd',
                interval,
                intervalCount: 1,
                metadata: {
                    features: ['Unlimited everything', '24/7 support', '100GB storage'],
                    popular: false,
                },
                active: true,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
        ];
        for (const product of products) {
            await ctx.runMutation(api_1.api.mutations.storeProduct, product);
            console.log(`✅ Created: ${product.name}`);
        }
        console.log('🎉 Done! Products seeded.');
        return { success: true, count: products.length };
    },
});
