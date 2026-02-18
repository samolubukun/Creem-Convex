/**
 * Tests for webhook utilities
 */

import {
  verifyWebhookSignature,
  verifyWebhookSignatureWithTimestamp,
  generateWebhookSignature,
  generateWebhookSignatureWithTimestamp,
} from '../convex/webhookUtils';
import { WebhookEvent } from '../convex/creemTypes';

describe('Webhook Utils', () => {
  const secret = 'test_webhook_secret_123';
  const mockEvent: WebhookEvent = {
    id: 'evt_123',
    type: 'payment.succeeded',
    data: {
      id: 'pay_123',
      amount: 1000,
      currency: 'usd',
      status: 'succeeded',
    },
    createdAt: Date.now(),
  };
  const payload = JSON.stringify(mockEvent);

  describe('verifyWebhookSignature', () => {
    it('should verify valid signature', () => {
      const signature = generateWebhookSignature(payload, secret);
      const result = verifyWebhookSignature(payload, signature, secret);

      expect(result.verified).toBe(true);
      expect(result.event).toEqual(mockEvent);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid signature', () => {
      const result = verifyWebhookSignature(payload, 'invalid_signature', secret);

      expect(result.verified).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.event).toBeUndefined();
    });

    it('should reject signature with wrong secret', () => {
      const signature = generateWebhookSignature(payload, 'wrong_secret');
      const result = verifyWebhookSignature(payload, signature, secret);

      expect(result.verified).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle malformed payload', () => {
      const signature = generateWebhookSignature('invalid json', secret);
      const result = verifyWebhookSignature('invalid json', signature, secret);

      // Signature verification should pass, but JSON parsing should fail
      expect(result.verified).toBe(false);
      expect(result.error).toContain('JSON');
    });

    it('should handle mismatched signature length', () => {
      const result = verifyWebhookSignature(payload, 'short', secret);
      expect(result.verified).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle empty payload', () => {
      const signature = generateWebhookSignature('', secret);
      const result = verifyWebhookSignature('', signature, secret);
      expect(result.verified).toBe(false);
    });

  });

  describe('verifyWebhookSignatureWithTimestamp', () => {
    it('should verify valid signature with timestamp', () => {
      const timestamp = Math.floor(Date.now() / 1000);
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret, timestamp);
      const result = verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret);

      expect(result.verified).toBe(true);
      expect(result.event).toEqual(mockEvent);
    });

    it('should reject expired timestamp', () => {
      const oldTimestamp = Math.floor(Date.now() / 1000) - 400; // 6+ minutes ago
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret, oldTimestamp);
      const result = verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret, 300);

      expect(result.verified).toBe(false);
      expect(result.error).toContain('tolerance');
    });

    it('should accept timestamp within tolerance', () => {
      const timestamp = Math.floor(Date.now() / 1000) - 200; // 3+ minutes ago
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret, timestamp);
      const result = verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret, 300);

      expect(result.verified).toBe(true);
    });

    it('should reject invalid signature format', () => {
      const result = verifyWebhookSignatureWithTimestamp(
        payload,
        'invalid_format',
        secret
      );

      expect(result.verified).toBe(false);
      expect(result.error).toContain('format');
    });

    it('should reject signature with wrong secret', () => {
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, 'wrong_secret');
      const result = verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret);

      expect(result.verified).toBe(false);
    });

    it('should reject signature with valid format but invalid JSON payload', () => {
      const invalidPayload = 'not json at all';
      const timestamp = Math.floor(Date.now() / 1000);
      const signedPayload = `${timestamp}.${invalidPayload}`;
      const sig = require('crypto').createHmac('sha256', secret).update(signedPayload).digest('hex');
      const signatureHeader = `t=${timestamp},v1=${sig}`;
      const result = verifyWebhookSignatureWithTimestamp(invalidPayload, signatureHeader, secret);
      expect(result.verified).toBe(false);
      expect(result.error).toContain('JSON');
    });
  });

  describe('generateWebhookSignature', () => {
    it('should generate consistent signatures', () => {
      const sig1 = generateWebhookSignature(payload, secret);
      const sig2 = generateWebhookSignature(payload, secret);

      expect(sig1).toBe(sig2);
      expect(sig1).toHaveLength(64); // SHA256 hex length
    });

    it('should generate different signatures for different payloads', () => {
      const sig1 = generateWebhookSignature(payload, secret);
      const sig2 = generateWebhookSignature(JSON.stringify({ different: 'data' }), secret);

      expect(sig1).not.toBe(sig2);
    });

    it('should generate different signatures for different secrets', () => {
      const sig1 = generateWebhookSignature(payload, secret);
      const sig2 = generateWebhookSignature(payload, 'different_secret');

      expect(sig1).not.toBe(sig2);
    });
  });

  describe('generateWebhookSignatureWithTimestamp', () => {
    it('should generate valid signature header format', () => {
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret);

      expect(signatureHeader).toMatch(/^t=\d+,v1=[a-f0-9]{64}$/);
    });

    it('should use provided timestamp', () => {
      const timestamp = 1234567890;
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret, timestamp);

      expect(signatureHeader).toContain(`t=${timestamp}`);
    });

    it('should generate consistent signatures for same timestamp', () => {
      const timestamp = Math.floor(Date.now() / 1000);
      const sig1 = generateWebhookSignatureWithTimestamp(payload, secret, timestamp);
      const sig2 = generateWebhookSignatureWithTimestamp(payload, secret, timestamp);

      expect(sig1).toBe(sig2);
    });
  });

  describe('Integration tests', () => {
    it('should verify signature generated with generateWebhookSignature', () => {
      const signature = generateWebhookSignature(payload, secret);
      const result = verifyWebhookSignature(payload, signature, secret);

      expect(result.verified).toBe(true);
      expect(result.event).toEqual(mockEvent);
    });

    it('should verify signature generated with generateWebhookSignatureWithTimestamp', () => {
      const signatureHeader = generateWebhookSignatureWithTimestamp(payload, secret);
      const result = verifyWebhookSignatureWithTimestamp(payload, signatureHeader, secret);

      expect(result.verified).toBe(true);
      expect(result.event).toEqual(mockEvent);
    });

    it('should handle complete webhook flow', () => {
      // Simulate webhook sender
      const senderSignature = generateWebhookSignatureWithTimestamp(payload, secret);

      // Simulate webhook receiver
      const receiverResult = verifyWebhookSignatureWithTimestamp(
        payload,
        senderSignature,
        secret
      );

      expect(receiverResult.verified).toBe(true);
      expect(receiverResult.event?.id).toBe('evt_123');
      expect(receiverResult.event?.type).toBe('payment.succeeded');
    });
  });

  describe('Error handling coverage', () => {
    it('should catch errors in verifyWebhookSignature', () => {
      // Passing null to Buffer.from (via calling with invalid types) might throw
      // But we can just mock a part of it if needed. 
      // Actually, passing an object instead of string signature might trigger it.
      const result = verifyWebhookSignature(payload, null as any, secret);
      expect(result.verified).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should catch errors in verifyWebhookSignatureWithTimestamp', () => {
      const result = verifyWebhookSignatureWithTimestamp(payload, null as any, secret);
      expect(result.verified).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
