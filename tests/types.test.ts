/**
 * Tests for TypeScript types
 */

import {
  PaymentStatus,
  SubscriptionStatus,
  BillingInterval,
  CreemProduct,
  CreemPayment,
  CreemSubscription,
  CreemCheckoutSession,
  CreemRefund,
  WebhookEventType,
  WebhookEvent,
  CreemError,
} from '../convex/creemTypes';

describe('Type Definitions', () => {
  describe('PaymentStatus', () => {
    it('should accept valid payment statuses', () => {
      const validStatuses: PaymentStatus[] = [
        'pending',
        'processing',
        'succeeded',
        'failed',
        'canceled',
        'refunded',
      ];

      validStatuses.forEach((status) => {
        expect(typeof status).toBe('string');
      });
    });
  });

  describe('SubscriptionStatus', () => {
    it('should accept valid subscription statuses', () => {
      const validStatuses: SubscriptionStatus[] = [
        'active',
        'past_due',
        'canceled',
        'paused',
        'trialing',
      ];

      validStatuses.forEach((status) => {
        expect(typeof status).toBe('string');
      });
    });
  });

  describe('BillingInterval', () => {
    it('should accept valid billing intervals', () => {
      const validIntervals: BillingInterval[] = [
        'day',
        'week',
        'month',
        'year',
        'one_time',
      ];

      validIntervals.forEach((interval) => {
        expect(typeof interval).toBe('string');
      });
    });
  });

  describe('CreemProduct', () => {
    it('should create valid product object', () => {
      const product: CreemProduct = {
        id: 'prod_123',
        name: 'Test Product',
        description: 'A test product',
        price: 1000,
        currency: 'usd',
        interval: 'month',
        intervalCount: 1,
        metadata: { test: true },
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(product.id).toBe('prod_123');
      expect(product.price).toBe(1000);
      expect(product.active).toBe(true);
    });
  });

  describe('CreemPayment', () => {
    it('should create valid payment object', () => {
      const payment: CreemPayment = {
        id: 'pay_123',
        productId: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(payment.status).toBe('succeeded');
      expect(payment.amount).toBe(1000);
    });

    it('should accept optional fields', () => {
      const payment: CreemPayment = {
        id: 'pay_123',
        checkoutId: 'checkout_123',
        customerId: 'cust_123',
        productId: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
        paymentMethod: 'card',
        customerInfo: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
        },
        metadata: { orderId: 'order_123' },
        createdAt: Date.now(),
        updatedAt: Date.now(),
        completedAt: Date.now(),
      };

      expect(payment.checkoutId).toBe('checkout_123');
      expect(payment.customerInfo?.name).toBe('John Doe');
    });
  });

  describe('CreemSubscription', () => {
    it('should create valid subscription object', () => {
      const now = Date.now();
      const subscription: CreemSubscription = {
        id: 'sub_123',
        productId: 'prod_123',
        status: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: now + 30 * 24 * 3600000,
        cancelAtPeriodEnd: false,
        createdAt: now,
        updatedAt: now,
      };

      expect(subscription.status).toBe('active');
      expect(subscription.cancelAtPeriodEnd).toBe(false);
    });
  });

  describe('CreemCheckoutSession', () => {
    it('should create valid checkout session object', () => {
      const checkout: CreemCheckoutSession = {
        id: 'checkout_123',
        productId: 'prod_123',
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
        url: 'https://checkout.creem.io/checkout_123',
        status: 'pending',
        expiresAt: Date.now() + 3600000,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(checkout.status).toBe('pending');
      expect(checkout.url).toContain('checkout');
    });
  });

  describe('CreemRefund', () => {
    it('should create valid refund object', () => {
      const refund: CreemRefund = {
        id: 'refund_123',
        paymentId: 'pay_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(refund.paymentId).toBe('pay_123');
      expect(refund.status).toBe('succeeded');
    });
  });

  describe('WebhookEventType', () => {
    it('should accept valid webhook event types', () => {
      const validTypes: WebhookEventType[] = [
        'checkout.completed',
        'subscription.active',
        'subscription.paid',
        'subscription.update',
        'subscription.canceled',
        'subscription.scheduled_cancel',
        'subscription.past_due',
        'subscription.expired',
        'subscription.trialing',
        'subscription.paused',
        'refund.created',
        'dispute.created',
      ];

      validTypes.forEach((type) => {
        expect(typeof type).toBe('string');
        expect(type).toMatch(/^(checkout|subscription|refund|dispute)\./);
      });
    });
  });

  describe('WebhookEvent', () => {
    it('should create valid webhook event object', () => {
      const event: WebhookEvent<CreemPayment> = {
        id: 'evt_123',
        type: 'checkout.completed',
        data: {
          id: 'pay_123',
          productId: 'prod_123',
          amount: 1000,
          currency: 'usd',
          status: 'succeeded',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        createdAt: Date.now(),
      };

      expect(event.type).toBe('checkout.completed');
      expect(event.data.status).toBe('succeeded');
    });
  });

  describe('CreemError', () => {
    it('should create error with message and code', () => {
      const error = new CreemError('Test error', 'TEST_ERROR');

      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.name).toBe('CreemError');
      expect(error).toBeInstanceOf(Error);
    });

    it('should accept optional status code and details', () => {
      const error = new CreemError(
        'Test error',
        'TEST_ERROR',
        400,
        { field: 'test' }
      );

      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual({ field: 'test' });
    });

    it('should be throwable', () => {
      expect(() => {
        throw new CreemError('Test error', 'TEST_ERROR');
      }).toThrow(CreemError);
    });

    it('should be catchable as Error', () => {
      try {
        throw new CreemError('Test error', 'TEST_ERROR');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(CreemError);
        if (error instanceof CreemError) {
          expect(error.code).toBe('TEST_ERROR');
        }
      }
    });
  });
});
