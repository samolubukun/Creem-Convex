/**
 * Webhook signature verification utilities
 */
import { WebhookVerificationResult } from './creemTypes';
/**
 * Verify CREEM webhook signature
 *
 * @param payload - Raw webhook payload (string)
 * @param signature - Signature from webhook headers
 * @param secret - Webhook secret from CREEM dashboard
 * @returns Verification result with parsed event if valid
 */
export declare function verifyWebhookSignature(payload: string, signature: string, secret: string): WebhookVerificationResult;
/**
 * Alternative verification method that accepts the signature format:
 * t=timestamp,v1=signature
 *
 * This is similar to Stripe's webhook signature format
 */
export declare function verifyWebhookSignatureWithTimestamp(payload: string, signatureHeader: string, secret: string, toleranceSeconds?: number): WebhookVerificationResult;
/**
 * Generate a test webhook signature for development/testing
 */
export declare function generateWebhookSignature(payload: string, secret: string): string;
/**
 * Generate a webhook signature with timestamp
 */
export declare function generateWebhookSignatureWithTimestamp(payload: string, secret: string, timestamp?: number): string;
//# sourceMappingURL=webhookUtils.d.ts.map