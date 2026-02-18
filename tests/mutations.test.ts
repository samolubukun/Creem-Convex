/**
 * Tests for Convex mutation handlers
 * Tests the actual handler logic with mocked Convex context
 */

import * as mutations from '../convex/mutations';

// Helper to create a mock mutation context
function createMockMutationCtx() {
  const store: Record<string, any[]> = {};
  let idCounter = 0;

  const mockDb = {
    insert: jest.fn(async (table: string, data: any) => {
      if (!store[table]) store[table] = [];
      const id = `id_${++idCounter}`;
      store[table].push({ _id: id, ...data });
      return id;
    }),
    get: jest.fn(async (id: string) => {
      for (const table of Object.values(store)) {
        const found = table.find((item: any) => item._id === id);
        if (found) return found;
      }
      return null;
    }),
    patch: jest.fn(async (id: string, updates: any) => {
      for (const table of Object.values(store)) {
        const idx = table.findIndex((item: any) => item._id === id);
        if (idx >= 0) {
          table[idx] = { ...table[idx], ...updates };
          return;
        }
      }
    }),
    delete: jest.fn(async (id: string) => {
      for (const table of Object.values(store)) {
        const idx = table.findIndex((item: any) => item._id === id);
        if (idx >= 0) {
          table.splice(idx, 1);
          return;
        }
      }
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
              const items = store[table] || [];
              return items.find((item: any) =>
                Object.entries(eqCriteria).every(([key, val]) => item[key] === val)
              ) || null;
            }),
            collect: jest.fn(async () => {
              const items = store[table] || [];
              if (Object.keys(eqCriteria).length === 0) return items;
              return items.filter((item: any) =>
                Object.entries(eqCriteria).every(([key, val]) => item[key] === val)
              );
            }),
          };
        }),
        collect: jest.fn(async () => store[table] || []),
      };
    }),
  };

  return { ctx: { db: mockDb }, store, mockDb };
}

describe('Mutation Handlers', () => {
  describe('storeProduct', () => {
    it('should insert a product into the database', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemProductId: 'prod_123',
        name: 'Test Product',
        price: 1000,
        currency: 'usd',
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const result = await (mutations.storeProduct as any).handler(ctx, args);
      expect(result).toBeDefined();
      expect(ctx.db.insert).toHaveBeenCalledWith('products', args);
    });
  });

  describe('upsertProductByCreemId', () => {
    it('should insert new product if not found', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemProductId: 'prod_new',
        name: 'New Product',
        price: 2000,
        currency: 'usd',
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const result = await (mutations.upsertProductByCreemId as any).handler(ctx, args);
      expect(result).toBeDefined();
    });

    it('should update existing product if found', async () => {
      const { ctx, store } = createMockMutationCtx();
      // Pre-populate store
      store['products'] = [{
        _id: 'existing_id',
        creemProductId: 'prod_existing',
        name: 'Old Name',
        price: 1000,
        currency: 'usd',
        active: true,
        createdAt: 1000,
        updatedAt: 1000,
      }];

      const args = {
        creemProductId: 'prod_existing',
        name: 'Updated Name',
        price: 2000,
        currency: 'usd',
        active: true,
        createdAt: 1000,
        updatedAt: 2000,
      };

      const result = await (mutations.upsertProductByCreemId as any).handler(ctx, args);
      expect(result).toBe('existing_id');
      expect(ctx.db.patch).toHaveBeenCalled();
    });
  });

  describe('updateProduct', () => {
    it('should update an existing product', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['products'] = [{
        _id: 'prod_id',
        creemProductId: 'prod_123',
        name: 'Product',
        price: 1000,
        currency: 'usd',
        active: true,
        createdAt: 1000,
        updatedAt: 1000,
      }];

      const result = await (mutations.updateProduct as any).handler(ctx, {
        creemProductId: 'prod_123',
        name: 'Updated',
        price: 2000,
        currency: 'usd',
        active: true,
        updatedAt: 2000,
      });
      expect(result).toBe('prod_id');
    });

    it('should throw if product not found', async () => {
      const { ctx } = createMockMutationCtx();
      await expect(
        (mutations.updateProduct as any).handler(ctx, {
          creemProductId: 'nonexistent',
          name: 'X',
          price: 100,
          currency: 'usd',
          active: true,
          updatedAt: 1000,
        })
      ).rejects.toThrow('not found');
    });
  });

  describe('storeCheckout', () => {
    it('should insert a checkout session', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemCheckoutId: 'co_123',
        productId: 'prod_123',
        status: 'pending' as const,
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
        expiresAt: Date.now() + 3600000,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const result = await (mutations.storeCheckout as any).handler(ctx, args);
      expect(result).toBeDefined();
      expect(ctx.db.insert).toHaveBeenCalledWith('checkoutSessions', args);
    });
  });

  describe('updateCheckoutStatus', () => {
    it('should update checkout status', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['checkoutSessions'] = [{
        _id: 'co_id',
        creemCheckoutId: 'co_123',
        status: 'pending',
      }];

      await (mutations.updateCheckoutStatus as any).handler(ctx, {
        creemCheckoutId: 'co_123',
        status: 'completed',
        updatedAt: 2000,
      });
      expect(ctx.db.patch).toHaveBeenCalledWith('co_id', {
        status: 'completed',
        updatedAt: 2000,
      });
    });

    it('should handle non-existent checkout gracefully', async () => {
      const { ctx } = createMockMutationCtx();
      // Should not throw
      await (mutations.updateCheckoutStatus as any).handler(ctx, {
        creemCheckoutId: 'nonexistent',
        status: 'expired',
        updatedAt: 2000,
      });
    });
  });

  describe('upsertPayment', () => {
    it('should insert new payment', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemPaymentId: 'pay_123',
        productId: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded' as const,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const result = await (mutations.upsertPayment as any).handler(ctx, args);
      expect(result).toBeDefined();
    });

    it('should insert payment with email from customerInfo', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemPaymentId: 'pay_456',
        productId: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded' as const,
        customerInfo: { email: 'test@example.com' },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await (mutations.upsertPayment as any).handler(ctx, args);
      expect(ctx.db.insert).toHaveBeenCalled();
    });

    it('should update existing payment', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['payments'] = [{
        _id: 'pay_id',
        creemPaymentId: 'pay_123',
        status: 'pending',
      }];

      await (mutations.upsertPayment as any).handler(ctx, {
        creemPaymentId: 'pay_123',
        productId: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
        createdAt: 1000,
        updatedAt: 2000,
      });
      expect(ctx.db.patch).toHaveBeenCalled();
    });
  });

  describe('updatePaymentStatusByCreemId', () => {
    it('should update payment status', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['payments'] = [{
        _id: 'pay_id',
        creemPaymentId: 'pay_123',
        status: 'pending',
      }];

      await (mutations.updatePaymentStatusByCreemId as any).handler(ctx, {
        creemPaymentId: 'pay_123',
        status: 'refunded',
        updatedAt: 2000,
      });
      expect(ctx.db.patch).toHaveBeenCalledWith('pay_id', {
        status: 'refunded',
        updatedAt: 2000,
      });
    });

    it('should handle non-existent payment gracefully', async () => {
      const { ctx } = createMockMutationCtx();
      await (mutations.updatePaymentStatusByCreemId as any).handler(ctx, {
        creemPaymentId: 'nonexistent',
        status: 'failed',
        updatedAt: 2000,
      });
      expect(ctx.db.patch).not.toHaveBeenCalled();
    });
  });

  describe('upsertSubscription', () => {
    it('should insert new subscription', async () => {
      const { ctx } = createMockMutationCtx();
      const now = Date.now();
      const args = {
        creemSubscriptionId: 'sub_123',
        productId: 'prod_123',
        status: 'active' as const,
        currentPeriodStart: now,
        currentPeriodEnd: now + 30 * 24 * 3600000,
        cancelAtPeriodEnd: false,
        createdAt: now,
        updatedAt: now,
      };

      const result = await (mutations.upsertSubscription as any).handler(ctx, args);
      expect(result).toBeDefined();
    });

    it('should update existing subscription', async () => {
      const { ctx, store } = createMockMutationCtx();
      const now = Date.now();
      store['subscriptions'] = [{
        _id: 'sub_id',
        creemSubscriptionId: 'sub_123',
        status: 'active',
      }];

      await (mutations.upsertSubscription as any).handler(ctx, {
        creemSubscriptionId: 'sub_123',
        productId: 'prod_123',
        status: 'canceled',
        currentPeriodStart: now,
        currentPeriodEnd: now + 30 * 24 * 3600000,
        cancelAtPeriodEnd: true,
        createdAt: now,
        updatedAt: now + 1000,
      });
      expect(ctx.db.patch).toHaveBeenCalled();
    });
  });

  describe('updateSubscription', () => {
    it('should update a subscription', async () => {
      const { ctx, store } = createMockMutationCtx();
      const now = Date.now();
      store['subscriptions'] = [{
        _id: 'sub_id',
        creemSubscriptionId: 'sub_123',
        status: 'active',
      }];

      await (mutations.updateSubscription as any).handler(ctx, {
        creemSubscriptionId: 'sub_123',
        status: 'paused',
        currentPeriodStart: now,
        currentPeriodEnd: now + 30 * 24 * 3600000,
        cancelAtPeriodEnd: false,
        updatedAt: now + 1000,
      });
      expect(ctx.db.patch).toHaveBeenCalled();
    });

    it('should handle non-existent subscription gracefully', async () => {
      const { ctx } = createMockMutationCtx();
      const now = Date.now();
      await (mutations.updateSubscription as any).handler(ctx, {
        creemSubscriptionId: 'nonexistent',
        status: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: now + 30 * 24 * 3600000,
        cancelAtPeriodEnd: false,
        updatedAt: now,
      });
      expect(ctx.db.patch).not.toHaveBeenCalled();
    });
  });

  describe('storeRefund', () => {
    it('should insert a refund', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemRefundId: 'ref_123',
        paymentId: 'pay_123',
        amount: 500,
        currency: 'usd',
        status: 'pending' as const,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const result = await (mutations.storeRefund as any).handler(ctx, args);
      expect(result).toBeDefined();
      expect(ctx.db.insert).toHaveBeenCalledWith('refunds', args);
    });
  });

  describe('logWebhookEvent', () => {
    it('should insert a webhook event', async () => {
      const { ctx } = createMockMutationCtx();
      const args = {
        creemEventId: 'evt_123',
        eventType: 'checkout.completed',
        payload: { test: true },
        processed: false,
        createdAt: Date.now(),
      };

      const result = await (mutations.logWebhookEvent as any).handler(ctx, args);
      expect(result).toBeDefined();
      expect(ctx.db.insert).toHaveBeenCalledWith('webhookEvents', args);
    });
  });

  describe('markWebhookProcessed', () => {
    it('should mark event as processed', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['webhookEvents'] = [{
        _id: 'evt_id',
        creemEventId: 'evt_123',
        processed: false,
      }];

      await (mutations.markWebhookProcessed as any).handler(ctx, {
        creemEventId: 'evt_123',
        processedAt: Date.now(),
      });
      expect(ctx.db.patch).toHaveBeenCalledWith('evt_id', expect.objectContaining({
        processed: true,
      }));
    });

    it('should handle non-existent event gracefully', async () => {
      const { ctx } = createMockMutationCtx();
      await (mutations.markWebhookProcessed as any).handler(ctx, {
        creemEventId: 'nonexistent',
        processedAt: Date.now(),
      });
      expect(ctx.db.patch).not.toHaveBeenCalled();
    });
  });

  describe('markWebhookError', () => {
    it('should mark event with error', async () => {
      const { ctx, store } = createMockMutationCtx();
      store['webhookEvents'] = [{
        _id: 'evt_id',
        creemEventId: 'evt_123',
        processed: false,
      }];

      await (mutations.markWebhookError as any).handler(ctx, {
        creemEventId: 'evt_123',
        error: 'Something went wrong',
      });
      expect(ctx.db.patch).toHaveBeenCalledWith('evt_id', {
        error: 'Something went wrong',
      });
    });

    it('should handle non-existent event gracefully', async () => {
      const { ctx } = createMockMutationCtx();
      await (mutations.markWebhookError as any).handler(ctx, {
        creemEventId: 'nonexistent',
        error: 'err',
      });
      expect(ctx.db.patch).not.toHaveBeenCalled();
    });
  });
});
