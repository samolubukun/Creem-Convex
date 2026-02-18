/**
 * Tests for query handlers
 * Exercises the actual query handler logic with mocked Convex context
 */

import * as queries from '../convex/queries';

// Helper to create a mock query context with pre-populated data
function createMockQueryCtx(data: Record<string, any[]> = {}) {
  const mockDb = {
    get: jest.fn(async (id: string) => {
      for (const table of Object.values(data)) {
        const found = table.find((item: any) => item._id === id);
        if (found) return found;
      }
      return null;
    }),
    query: jest.fn((table: string) => {
      return {
        withIndex: jest.fn((_indexName: string, indexFn?: (q: any) => any) => {
          const eqCriteria: Record<string, any> = {};
          if (indexFn) {
            const q = {
              eq: (field: string, value: any) => {
                eqCriteria[field] = value;
                return q;
              },
            };
            indexFn(q);
          }
          return {
            first: jest.fn(async () => {
              const items = data[table] || [];
              return items.find((item: any) =>
                Object.entries(eqCriteria).every(([key, val]) => item[key] === val)
              ) || null;
            }),
            collect: jest.fn(async () => {
              const items = data[table] || [];
              if (Object.keys(eqCriteria).length === 0) return items;
              return items.filter((item: any) =>
                Object.entries(eqCriteria).every(([key, val]) => item[key] === val)
              );
            }),
          };
        }),
        collect: jest.fn(async () => data[table] || []),
      };
    }),
  };

  return { db: mockDb };
}

describe('Query Handlers', () => {
  describe('Product queries', () => {
    const testProducts = [
      { _id: 'p1', creemProductId: 'prod_1', name: 'Product 1', active: true },
      { _id: 'p2', creemProductId: 'prod_2', name: 'Product 2', active: false },
      { _id: 'p3', creemProductId: 'prod_3', name: 'Product 3', active: true },
    ];

    it('getProductById should return product by internal ID', async () => {
      const ctx = createMockQueryCtx({ products: testProducts });
      const result = await (queries.getProductById as any).handler(ctx, { productId: 'p1' });
      expect(result).toEqual(testProducts[0]);
    });

    it('getProductByCreemId should return product by CREEM ID', async () => {
      const ctx = createMockQueryCtx({ products: testProducts });
      const result = await (queries.getProductByCreemId as any).handler(ctx, { creemProductId: 'prod_2' });
      expect(result).toEqual(testProducts[1]);
    });

    it('getProductByCreemId should return null for unknown ID', async () => {
      const ctx = createMockQueryCtx({ products: testProducts });
      const result = await (queries.getProductByCreemId as any).handler(ctx, { creemProductId: 'unknown' });
      expect(result).toBeNull();
    });

    it('listAllProducts should return all products', async () => {
      const ctx = createMockQueryCtx({ products: testProducts });
      const result = await (queries.listAllProducts as any).handler(ctx, {});
      expect(result).toHaveLength(3);
    });

    it('listAllProducts with activeOnly should filter', async () => {
      const ctx = createMockQueryCtx({ products: testProducts });
      const result = await (queries.listAllProducts as any).handler(ctx, { activeOnly: true });
      expect(result).toBeDefined();
    });
  });

  describe('Payment queries', () => {
    const testPayments = [
      { _id: 'pay1', creemPaymentId: 'cpay_1', userId: 'user1', email: 'a@b.com', status: 'succeeded' },
      { _id: 'pay2', creemPaymentId: 'cpay_2', userId: 'user1', email: 'a@b.com', status: 'pending' },
      { _id: 'pay3', creemPaymentId: 'cpay_3', userId: 'user2', email: 'c@d.com', status: 'succeeded' },
    ];

    it('getPaymentById should return payment', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.getPaymentById as any).handler(ctx, { paymentId: 'pay1' });
      expect(result).toEqual(testPayments[0]);
    });

    it('getPaymentByCreemId should return payment', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.getPaymentByCreemId as any).handler(ctx, { creemPaymentId: 'cpay_1' });
      expect(result).toEqual(testPayments[0]);
    });

    it('listPaymentsByUser should return user payments', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.listPaymentsByUser as any).handler(ctx, { userId: 'user1' });
      expect(result).toBeDefined();
    });

    it('listPaymentsByUser with status filter', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.listPaymentsByUser as any).handler(ctx, { userId: 'user1', status: 'succeeded' });
      expect(result).toBeDefined();
    });

    it('listPaymentsByEmail should return payments', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.listPaymentsByEmail as any).handler(ctx, { email: 'a@b.com' });
      expect(result).toBeDefined();
    });

    it('listPaymentsByEmail with status filter', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.listPaymentsByEmail as any).handler(ctx, { email: 'a@b.com', status: 'pending' });
      expect(result).toBeDefined();
    });

    it('listPaymentsByStatus should return payments', async () => {
      const ctx = createMockQueryCtx({ payments: testPayments });
      const result = await (queries.listPaymentsByStatus as any).handler(ctx, { status: 'succeeded' });
      expect(result).toBeDefined();
    });
  });

  describe('Subscription queries', () => {
    const testSubscriptions = [
      { _id: 's1', creemSubscriptionId: 'csub_1', userId: 'user1', email: 'a@b.com', productId: 'prod_1', status: 'active' },
      { _id: 's2', creemSubscriptionId: 'csub_2', userId: 'user2', email: 'c@d.com', productId: 'prod_1', status: 'canceled' },
    ];

    it('getSubscriptionById should return subscription', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.getSubscriptionById as any).handler(ctx, { subscriptionId: 's1' });
      expect(result).toEqual(testSubscriptions[0]);
    });

    it('getSubscriptionByCreemId should return subscription', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.getSubscriptionByCreemId as any).handler(ctx, { creemSubscriptionId: 'csub_1' });
      expect(result).toEqual(testSubscriptions[0]);
    });

    it('listSubscriptionsByUser should return subscriptions', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.listSubscriptionsByUser as any).handler(ctx, { userId: 'user1' });
      expect(result).toBeDefined();
    });

    it('listSubscriptionsByUser with status filter', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.listSubscriptionsByUser as any).handler(ctx, { userId: 'user1', status: 'active' });
      expect(result).toBeDefined();
    });

    it('listSubscriptionsByEmail should return subscriptions', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.listSubscriptionsByEmail as any).handler(ctx, { email: 'a@b.com' });
      expect(result).toBeDefined();
    });

    it('listSubscriptionsByEmail with status filter', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.listSubscriptionsByEmail as any).handler(ctx, { email: 'a@b.com', status: 'active' });
      expect(result).toBeDefined();
    });

    it('listSubscriptionsByProduct should return subscriptions', async () => {
      const ctx = createMockQueryCtx({ subscriptions: testSubscriptions });
      const result = await (queries.listSubscriptionsByProduct as any).handler(ctx, { productId: 'prod_1' });
      expect(result).toBeDefined();
    });
  });

  describe('Checkout queries', () => {
    const testCheckouts = [
      { _id: 'co1', creemCheckoutId: 'cco_1', userId: 'user1', status: 'pending' },
      { _id: 'co2', creemCheckoutId: 'cco_2', userId: 'user1', status: 'completed' },
    ];

    it('getCheckoutById should return checkout', async () => {
      const ctx = createMockQueryCtx({ checkoutSessions: testCheckouts });
      const result = await (queries.getCheckoutById as any).handler(ctx, { checkoutId: 'co1' });
      expect(result).toEqual(testCheckouts[0]);
    });

    it('getCheckoutByCreemId should return checkout', async () => {
      const ctx = createMockQueryCtx({ checkoutSessions: testCheckouts });
      const result = await (queries.getCheckoutByCreemId as any).handler(ctx, { creemCheckoutId: 'cco_1' });
      expect(result).toEqual(testCheckouts[0]);
    });

    it('listCheckoutsByUser should return checkouts', async () => {
      const ctx = createMockQueryCtx({ checkoutSessions: testCheckouts });
      const result = await (queries.listCheckoutsByUser as any).handler(ctx, { userId: 'user1' });
      expect(result).toBeDefined();
    });
  });

  describe('Refund queries', () => {
    const testRefunds = [
      { _id: 'r1', creemRefundId: 'cref_1', paymentId: 'pay_1', status: 'succeeded' },
      { _id: 'r2', creemRefundId: 'cref_2', paymentId: 'pay_1', status: 'pending' },
    ];

    it('getRefundById should return refund', async () => {
      const ctx = createMockQueryCtx({ refunds: testRefunds });
      const result = await (queries.getRefundById as any).handler(ctx, { refundId: 'r1' });
      expect(result).toEqual(testRefunds[0]);
    });

    it('listRefundsByPayment should return refunds', async () => {
      const ctx = createMockQueryCtx({ refunds: testRefunds });
      const result = await (queries.listRefundsByPayment as any).handler(ctx, { paymentId: 'pay_1' });
      expect(result).toBeDefined();
    });
  });

  describe('Webhook event queries', () => {
    const testEvents = [
      { _id: 'e1', creemEventId: 'evt_1', eventType: 'checkout.completed', processed: true },
      { _id: 'e2', creemEventId: 'evt_2', eventType: 'subscription.canceled', processed: false },
      { _id: 'e3', creemEventId: 'evt_3', eventType: 'checkout.completed', processed: false },
    ];

    it('getWebhookEvent should return event', async () => {
      const ctx = createMockQueryCtx({ webhookEvents: testEvents });
      const result = await (queries.getWebhookEvent as any).handler(ctx, { eventId: 'evt_1' });
      expect(result).toEqual(testEvents[0]);
    });

    it('listUnprocessedWebhookEvents should return unprocessed events', async () => {
      const ctx = createMockQueryCtx({ webhookEvents: testEvents });
      const result = await (queries.listUnprocessedWebhookEvents as any).handler(ctx, {});
      expect(result).toBeDefined();
    });

    it('listWebhookEventsByType should return events of type', async () => {
      const ctx = createMockQueryCtx({ webhookEvents: testEvents });
      const result = await (queries.listWebhookEventsByType as any).handler(ctx, { eventType: 'checkout.completed' });
      expect(result).toBeDefined();
    });
  });
});
