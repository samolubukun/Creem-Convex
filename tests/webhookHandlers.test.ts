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
        eventType: 'checkout.completed',
        payload: {
          type: 'checkout.completed',
          data: {
            id: 'co_123',
            order_id: 'ord_123',
            product_id: 'prod_123',
            amount: 1000,
            currency: 'usd',
            status: 'completed',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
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
        eventType: 'checkout.completed',
        payload: {},
      });

      expect(result).toEqual({ skipped: true, reason: 'already_processed' });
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
            order_id: 'ord_123',
            product_id: 'prod_123',
            amount: 1000,
            currency: 'usd',
            customer: { email: 'test@example.com' },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle refund.created events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_refund',
        eventType: 'refund.created',
        payload: {
          type: 'refund.created',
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

    it('should handle subscription.active events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_active',
        eventType: 'subscription.active',
        payload: {
          type: 'subscription.active',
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

    it('should handle subscription.update events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_update',
        eventType: 'subscription.update',
        payload: {
          type: 'subscription.update',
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

    it('should handle subscription.paid events', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;
      const now = Date.now();

      await handler(mockCtx, {
        eventId: 'evt_sub_paid',
        eventType: 'subscription.paid',
        payload: {
          type: 'subscription.paid',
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

    it('should handle checkout.completed events with payment data', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      await handler(mockCtx, {
        eventId: 'evt_co_complete',
        eventType: 'checkout.completed',
        payload: {
          type: 'checkout.completed',
          data: {
            id: 'co_123',
            order_id: 'ord_123',
            product_id: 'prod_123',
            amount: 2999,
            currency: 'usd',
            customer: { email: 'user@example.com', name: 'Test User' },
            updated_at: new Date().toISOString(),
          },
        },
      });

      expect(mockCtx.runMutation).toHaveBeenCalled();
    });

    it('should handle dispute.created events gracefully', async () => {
      const mockCtx = createMockActionCtx();
      const handler = (webhooks.processWebhookEvent as any).handler;

      const result = await handler(mockCtx, {
        eventId: 'evt_dispute',
        eventType: 'dispute.created',
        payload: {
          type: 'dispute.created',
          data: {
            id: 'dsp_123',
          },
        },
      });

      expect(result).toEqual({ success: true });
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
        eventType: 'checkout.completed',
        payload: {
          type: 'checkout.completed',
          data: {
            id: 'co_123',
            order_id: 'ord_123',
            product_id: 'prod_123',
            amount: 1000,
            currency: 'usd',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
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
        eventType: 'checkout.completed',
        payload: {
          type: 'checkout.completed',
          data: {
            id: 'co_456',
            order_id: 'ord_456',
            product_id: 'prod_123',
            amount: 1000,
            currency: 'usd',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
      })).rejects.toBe('string_error');
    });
  });
});
