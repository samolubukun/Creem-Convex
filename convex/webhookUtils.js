"use strict";
/**
 * Webhook signature verification utilities
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyWebhookSignature = verifyWebhookSignature;
exports.verifyWebhookSignatureWithTimestamp = verifyWebhookSignatureWithTimestamp;
exports.generateWebhookSignature = generateWebhookSignature;
exports.generateWebhookSignatureWithTimestamp = generateWebhookSignatureWithTimestamp;
const crypto_1 = __importDefault(require("crypto"));
/**
 * Verify CREEM webhook signature
 *
 * @param payload - Raw webhook payload (string)
 * @param signature - Signature from webhook headers
 * @param secret - Webhook secret from CREEM dashboard
 * @returns Verification result with parsed event if valid
 */
function verifyWebhookSignature(payload, signature, secret) {
    try {
        // CREEM uses HMAC-SHA256 for webhook signatures
        const expectedSignature = crypto_1.default
            .createHmac('sha256', secret)
            .update(payload)
            .digest('hex');
        // Constant-time comparison to prevent timing attacks
        const verified = crypto_1.default.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
        if (!verified) {
            return {
                verified: false,
                error: 'Invalid signature',
            };
        }
        // Parse the event
        const event = JSON.parse(payload);
        return {
            verified: true,
            event,
        };
    }
    catch (error) {
        return {
            verified: false,
            error: error instanceof Error ? error.message : 'Verification failed',
        };
    }
}
/**
 * Alternative verification method that accepts the signature format:
 * t=timestamp,v1=signature
 *
 * This is similar to Stripe's webhook signature format
 */
function verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret, toleranceSeconds = 300 // 5 minutes
) {
    try {
        // Parse signature header
        const signatureParts = signatureHeader.split(',').reduce((acc, part) => {
            const [key, value] = part.split('=');
            acc[key] = value;
            return acc;
        }, {});
        const timestamp = signatureParts.t;
        const signature = signatureParts.v1;
        if (!timestamp || !signature) {
            return {
                verified: false,
                error: 'Invalid signature format',
            };
        }
        // Check timestamp to prevent replay attacks
        const currentTime = Math.floor(Date.now() / 1000);
        const timestampNumber = parseInt(timestamp, 10);
        if (Math.abs(currentTime - timestampNumber) > toleranceSeconds) {
            return {
                verified: false,
                error: 'Timestamp outside tolerance window',
            };
        }
        // Compute expected signature
        const signedPayload = `${timestamp}.${payload}`;
        const expectedSignature = crypto_1.default
            .createHmac('sha256', secret)
            .update(signedPayload)
            .digest('hex');
        // Constant-time comparison
        const verified = crypto_1.default.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
        if (!verified) {
            return {
                verified: false,
                error: 'Invalid signature',
            };
        }
        // Parse the event
        const event = JSON.parse(payload);
        return {
            verified: true,
            event,
        };
    }
    catch (error) {
        return {
            verified: false,
            error: error instanceof Error ? error.message : 'Verification failed',
        };
    }
}
/**
 * Generate a test webhook signature for development/testing
 */
function generateWebhookSignature(payload, secret) {
    return crypto_1.default
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');
}
/**
 * Generate a webhook signature with timestamp
 */
function generateWebhookSignatureWithTimestamp(payload, secret, timestamp) {
    const ts = timestamp || Math.floor(Date.now() / 1000);
    const signedPayload = `${ts}.${payload}`;
    const signature = crypto_1.default
        .createHmac('sha256', secret)
        .update(signedPayload)
        .digest('hex');
    return `t=${ts},v1=${signature}`;
}
