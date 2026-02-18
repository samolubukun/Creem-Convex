"use strict";
"use node";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySignature = void 0;
/**
 * Webhook signature verification action
 *
 * This runs as a Node.js action so it can access:
 * 1. The `crypto` module for HMAC-SHA256 verification
 * 2. `process.env` for the webhook secret
 */
const crypto_1 = __importDefault(require("crypto"));
const server_1 = require("./_generated/server");
const values_1 = require("convex/values");
exports.verifySignature = (0, server_1.action)({
    args: {
        payload: values_1.v.string(),
        signature: values_1.v.string(),
    },
    handler: async (_ctx, args) => {
        try {
            const secret = process.env.CREEM_WEBHOOK_SECRET;
            if (!secret) {
                return { verified: false, error: 'CREEM_WEBHOOK_SECRET not configured' };
            }
            const expectedSignature = crypto_1.default
                .createHmac('sha256', secret)
                .update(args.payload)
                .digest('hex');
            // Use timing-safe comparison to prevent timing attacks
            const sigBuffer = Buffer.from(args.signature);
            const expectedBuffer = Buffer.from(expectedSignature);
            if (sigBuffer.length !== expectedBuffer.length) {
                return { verified: false, error: 'Invalid signature' };
            }
            const verified = crypto_1.default.timingSafeEqual(sigBuffer, expectedBuffer);
            if (!verified) {
                return { verified: false, error: 'Invalid signature' };
            }
            const event = JSON.parse(args.payload);
            return { verified: true, event };
        }
        catch (error) {
            return {
                verified: false,
                error: error instanceof Error ? error.message : 'Verification failed',
            };
        }
    },
});
