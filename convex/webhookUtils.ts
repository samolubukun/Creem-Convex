"use node";

/**
 * Webhook signature verification utilities
 */

import crypto from 'crypto';
import { WebhookEvent, WebhookVerificationResult } from './creemTypes';

/**
 * Verify CREEM webhook signature
 * 
 * @param payload - Raw webhook payload (string)
 * @param signature - Signature from webhook headers
 * @param secret - Webhook secret from CREEM dashboard
 * @returns Verification result with parsed event if valid
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): WebhookVerificationResult {
  try {
    // CREEM uses HMAC-SHA256 for webhook signatures
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    // Constant-time comparison to prevent timing attacks
    const verified = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    if (!verified) {
      return {
        verified: false,
        error: 'Invalid signature',
      };
    }

    // Parse the event
    const event = JSON.parse(payload) as WebhookEvent;

    return {
      verified: true,
      event,
    };
  } catch (error) {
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
export function verifyWebhookSignatureWithTimestamp(
  payload: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = 300 // 5 minutes
): WebhookVerificationResult {
  try {
    // Parse signature header
    const signatureParts = signatureHeader.split(',').reduce((acc, part) => {
      const [key, value] = part.split('=');
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);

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
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signedPayload)
      .digest('hex');

    // Constant-time comparison
    const verified = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );

    if (!verified) {
      return {
        verified: false,
        error: 'Invalid signature',
      };
    }

    // Parse the event
    const event = JSON.parse(payload) as WebhookEvent;

    return {
      verified: true,
      event,
    };
  } catch (error) {
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

/**
 * Generate a test webhook signature for development/testing
 */
export function generateWebhookSignature(payload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
}

/**
 * Generate a webhook signature with timestamp
 */
export function generateWebhookSignatureWithTimestamp(
  payload: string,
  secret: string,
  timestamp?: number
): string {
  const ts = timestamp || Math.floor(Date.now() / 1000);
  const signedPayload = `${ts}.${payload}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signedPayload)
    .digest('hex');
  
  return `t=${ts},v1=${signature}`;
}
