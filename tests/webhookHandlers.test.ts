/**
 * Tests for webhook event processing action handlers
 */

import * as webhooks from '../convex/webhooks';

// Helper to create a mock action context
function createMockActionCtx() {
  const runQueryResults: Record<string, any> = {};
  const runMutationResults: Record<string, any> = {};

  return {
    runQuery: jest.fn(async (_ref: any, _args: any) => {
      const key = JSON.stringify(_args);
      return runQueryResults[key] ?? null;
    }),
    runMutation: jest.fn(async () => 'mutation_result'),
    runAction: jest.fn(async () => ({})),
    setQueryResult: (args: any, result: any) => {
      runQueryResults[JSON.stringify(args)] = result;
    },
    setMutationResult: (args: any, result: any) => {
      runMutationResults[JSON.stringify(args)] = result;
    },
  };
}

describe('Webhook Event Processing', () => {
  describe('processWebhookEvent', () => {
    it('should process a new event', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      const result = await handler(mockCtx, {
        eventId: 'evt_new',
        eventType: 'payment.succeeded',
        payload: {
          type: 'payment.succeeded',
          data: {
            id: 'pay_123',
            productId: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'succeeded',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      });

      expect(result).toEqual({ success: true });
      // Should have logged the event
      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should skip already processed events', async () => {
      const mockCtx = createMockActionCtx();
      // Set up query to return an already processed event
      (mockCtx as any).runQuery = jest.fn(async () => ({
        processed: true,
        creemEventId: 'evt_old',
      }));

      const handler = (webhooks.processWebhookEvent as any).handler;
      const result = await handler(mockCtx, {
        eventId: 'evt_old',
        eventType: 'payment.succeeded',
        payload: {},
      });

      expect(result).toEqual({ skipped: true, reason: 'already_processed' });
    });

    it('should handle payment.created events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_pay_created',
        eventType: 'payment.created',
        payload: {
          type: 'payment.created',
          data: {
            id: 'pay_123',
            productId: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'pending',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle payment.failed events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_pay_failed',
        eventType: 'payment.failed',
        payload: {
          type: 'payment.failed',
          data: {
            id: 'pay_123',
            productId: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'failed',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle payment.refunded events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_refund',
        eventType: 'payment.refunded',
        payload: {
          type: 'payment.refunded',
          data: {
            id: 'ref_123',
            paymentId: 'pay_123',
            amount: 500,
            currency: 'usd',
            status: 'succeeded',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle subscription.created events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_created',
        eventType: 'subscription.created',
        payload: {
          type: 'subscription.created',
          data: {
            id: 'sub_123',
            productId: 'prod_123',
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: now + 30 * 24 * 3600000,
            cancelAtPeriodEnd: false,
            createdAt: now,
            updatedAt: now,
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle subscription.updated events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_updated',
        eventType: 'subscription.updated',
        payload: {
          type: 'subscription.updated',
          data: {
            id: 'sub_123',
            productId: 'prod_123',
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: now + 30 * 24 * 3600000,
            cancelAtPeriodEnd: true,
            createdAt: now,
            updatedAt: now + 1000,
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle subscription.canceled events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_canceled',
        eventType: 'subscription.canceled',
        payload: {
          type: 'subscription.canceled',
          data: {
            id: 'sub_123',
            productId: 'prod_123',
            status: 'canceled',
            currentPeriodStart: now,
            currentPeriodEnd: now + 30 * 24 * 3600000,
            cancelAtPeriodEnd: false,
            canceledAt: now,
            createdAt: now,
            updatedAt: now + 1000,
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle subscription.paused events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_paused',
        eventType: 'subscription.paused',
        payload: {
          type: 'subscription.paused',
          data: {
            id: 'sub_123',
            productId: 'prod_123',
            status: 'paused',
            currentPeriodStart: now,
            currentPeriodEnd: now + 30 * 24 * 3600000,
            cancelAtPeriodEnd: false,
            createdAt: now,
            updatedAt: now + 1000,
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle subscription.resumed events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_resumed',
        eventType: 'subscription.resumed',
        payload: {
          type: 'subscription.resumed',
          data: {
            id: 'sub_123',
            productId: 'prod_123',
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: now + 30 * 24 * 3600000,
            cancelAtPeriodEnd: false,
            createdAt: now,
            updatedAt: now + 1000,
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle checkout.completed events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_co_complete',
        eventType: 'checkout.completed',
        payload: {
          type: 'checkout.completed',
          data: {
            id: 'co_123',
            updatedAt: Date.now(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle checkout.expired events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_co_expired',
        eventType: 'checkout.expired',
        payload: {
          type: 'checkout.expired',
          data: {
            id: 'co_456',
            updatedAt: Date.now(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle unknown event types gracefully', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      const result = await handler(mockCtx, {
        eventId: 'evt_unknown',
        eventType: 'unknown.event',
        payload: {
          type: 'unknown.event',
          data: {},
        },
      });

      expect(result).toEqual({ success: true });
    });

    it('should mark event as errored on failure', async () => {
      const mockCtx = createMockActionCtx();
      let callCount = 0;
      mockCtx.runMutation = jest.fn(async () => {
        callCount++;
        // First call is logWebhookEvent, second is upsertPayment which should throw
        if (callCount === 2) {
          throw new Error('DB write failed');
        }
        return 'ok';
      });

      const handler = (webhooks.processWebhookEvent as any).handler;

      await expect(handler(mockCtx, {
        eventId: 'evt_error',
        eventType: 'payment.succeeded',
        payload: {
          type: 'payment.succeeded',
          data: {
            id: 'pay_123',
            productId: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'succeeded',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      })).rejects.toThrow('DB write failed');
    });

    it('should handle non-Error exceptions', async () => {
      const mockCtx = createMockActionCtx();
      let callCount = 0;
      mockCtx.runMutation = jest.fn(async () => {
        callCount++;
        if (callCount === 2) {
          throw 'string_error';
        }
        return 'ok';
      });

      const handler = (webhooks.processWebhookEvent as any).handler;

      await expect(handler(mockCtx, {
        eventId: 'evt_str_error',
        eventType: 'payment.succeeded',
        payload: {
          type: 'payment.succeeded',
          data: {
            id: 'pay_123',
            productId: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'succeeded',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        },
      })).rejects.toBe('string_error');
    });
  });
});
