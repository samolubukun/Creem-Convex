"use node";

/**
 * Webhook signature verification action
 * 
 * This runs as a Node.js action so it can access:
 * 1. The `crypto` module for HMAC-SHA256 verification
 * 2. `process.env` for the webhook secret
 */

import crypto from 'crypto';
import { action } from './_generated/server';
import { v } from 'convex/values';

export const verifySignature = action({
  args: {
    payload: v.string(),
    signature: v.string(),
  },
  handler: async (_ctx, args) => {
    try {
      const secret = process.env.CREEM_WEBHOOK_SECRET;
      if (!secret) {
        return { verified: false, error: 'CREEM_WEBHOOK_SECRET not configured' };
      }

      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(args.payload)
        .digest('hex');

      // Use timing-safe comparison to prevent timing attacks
      const sigBuffer = Buffer.from(args.signature);
      const expectedBuffer = Buffer.from(expectedSignature);

      if (sigBuffer.length !== expectedBuffer.length) {
        return { verified: false, error: 'Invalid signature' };
      }

      const verified = crypto.timingSafeEqual(sigBuffer, expectedBuffer);

      if (!verified) {
        return { verified: false, error: 'Invalid signature' };
      }

      const event = JSON.parse(args.payload);
      return { verified: true, event };
    } catch (error) {
      return {
        verified: false,
        error: error instanceof Error ? error.message : 'Verification failed',
      };
    }
  },
});
