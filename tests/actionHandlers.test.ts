/**
 * Tests for Convex action handlers (checkouts, products, subscriptions)
 * Tests the handler logic with mocked Convex context and CREEM client
 */

import * as checkouts from '../convex/checkouts';
import * as products from '../convex/products';
import * as subscriptions from '../convex/subscriptions';

// Mock the creemClient module
jest.mock('../convex/creemClient', () => ({
  createCreemClient: () => ({
    createCheckout: jest.fn(async (args: any) => ({
      id: 'co_123',
      productId: args.productId,
      url: 'https://checkout.creem.io/co_123',
      status: 'pending',
      expiresAt: Date.now() + 3600000,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    getCheckout: jest.fn(async (id: string) => ({
      id,
      productId: 'prod_123',
      url: 'https://checkout.creem.io/' + id,
      status: 'pending',
      expiresAt: Date.now() + 3600000,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    getPayment: jest.fn(async (id: string) => ({
      id,
      productId: 'prod_123',
      amount: 1000,
      currency: 'usd',
      status: 'succeeded',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    listPayments: jest.fn(async () => ({
      data: [],
      hasMore: false,
    })),
    createRefund: jest.fn(async (args: any) => ({
      id: 'ref_123',
      paymentId: args.paymentId,
      amount: args.amount || 1000,
      currency: 'usd',
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    getRefund: jest.fn(async (id: string) => ({
      id,
      paymentId: 'pay_123',
      amount: 1000,
      currency: 'usd',
      status: 'succeeded',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    createProduct: jest.fn(async (args: any) => ({
      id: 'prod_new',
      name: args.name,
      price: args.price,
      currency: args.currency,
      active: true,
      interval: args.interval,
      intervalCount: args.intervalCount,
      metadata: args.metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    getProduct: jest.fn(async (id: string) => ({
      id,
      name: 'Test Product',
      price: 1000,
      currency: 'usd',
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    listProducts: jest.fn(async () => ({
      data: [],
      hasMore: false,
    })),
    updateProduct: jest.fn(async (id: string, updates: any) => ({
      id,
      name: updates.name || 'Test Product',
      price: updates.price || 1000,
      currency: 'usd',
      active: true,
      interval: updates.interval,
      intervalCount: updates.intervalCount,
      metadata: updates.metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    getSubscription: jest.fn(async (id: string) => ({
      id,
      productId: 'prod_123',
      status: 'active',
      currentPeriodStart: Date.now(),
      currentPeriodEnd: Date.now() + 30 * 24 * 3600000,
      cancelAtPeriodEnd: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    listSubscriptions: jest.fn(async () => ({
      data: [],
      hasMore: false,
    })),
    updateSubscription: jest.fn(async (id: string, updates: any) => ({
      id,
      productId: 'prod_123',
      status: 'active',
      currentPeriodStart: Date.now(),
      currentPeriodEnd: Date.now() + 30 * 24 * 3600000,
      canceledAt: updates.cancelAtPeriodEnd ? Date.now() : undefined,
      cancelAtPeriodEnd: updates.cancelAtPeriodEnd ?? false,
      metadata: updates.metadata,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
    cancelSubscription: jest.fn(async (id: string) => ({
      id,
      productId: 'prod_123',
      status: 'canceled',
      currentPeriodStart: Date.now(),
      currentPeriodEnd: Date.now() + 30 * 24 * 3600000,
      canceledAt: Date.now(),
      cancelAtPeriodEnd: false,
      metadata: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
  }),
}));

// Create a mock action context
function createMockActionCtx() {
  return {
    runQuery: jest.fn(async () => null),
    runMutation: jest.fn(async () => 'mutation_id'),
    runAction: jest.fn(async () => ({})),
  };
}

describe('Checkout Action Handlers', () => {
  it('createCheckout should create session and store it', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.createCheckout as any).handler;

    const result = await handler(ctx, {
      productId: 'prod_123',
      successUrl: 'https://example.com/success',
      cancelUrl: 'https://example.com/cancel',
      userId: 'user_123',
    });

    expect(result.checkoutId).toBe('co_123');
    expect(result.checkoutUrl).toBe('https://checkout.creem.io/co_123');
    expect(ctx.runMutation).toHaveBeenCalled();
  });

  it('createCheckout with optional params', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.createCheckout as any).handler;

    const result = await handler(ctx, {
      productId: 'prod_123',
      successUrl: 'https://example.com/success',
      cancelUrl: 'https://example.com/cancel',
      customerEmail: 'test@example.com',
      metadata: { ref: 'abc' },
      expiresInMinutes: 30,
    });

    expect(result.checkoutId).toBeDefined();
    expect(result.checkoutUrl).toBeDefined();
  });

  it('getCheckout should return checkout details', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.getCheckout as any).handler;

    const result = await handler(ctx, { checkoutId: 'co_123' });
    expect(result.id).toBe('co_123');
  });

  it('getPayment should return payment details', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.getPayment as any).handler;

    const result = await handler(ctx, { paymentId: 'pay_123' });
    expect(result.id).toBe('pay_123');
    expect(result.status).toBe('succeeded');
  });

  it('listPayments should return payment list', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.listPayments as any).handler;

    const result = await handler(ctx, { limit: 10, offset: 0 });
    expect(result.data).toEqual([]);
    expect(result.hasMore).toBe(false);
  });

  it('createRefund should create refund and store it', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.createRefund as any).handler;

    const result = await handler(ctx, {
      paymentId: 'pay_123',
      amount: 500,
      reason: 'Customer requested',
    });

    expect(result.id).toBe('ref_123');
    expect(ctx.runMutation).toHaveBeenCalled();
  });

  it('getRefund should return refund details', async () => {
    const ctx = createMockActionCtx();
    const handler = (checkouts.getRefund as any).handler;

    const result = await handler(ctx, { refundId: 'ref_123' });
    expect(result.id).toBe('ref_123');
  });
});

describe('Product Action Handlers', () => {
  it('createProduct should create product and store it', async () => {
    const ctx = createMockActionCtx();
    const handler = (products.createProduct as any).handler;

    const result = await handler(ctx, {
      name: 'Test Product',
      price: 1000,
      currency: 'usd',
      interval: 'month',
      intervalCount: 1,
    });

    expect(result.creemProductId).toBe('prod_new');
    expect(ctx.runMutation).toHaveBeenCalled();
  });

  it('getProduct should return product details', async () => {
    const ctx = createMockActionCtx();
    const handler = (products.getProduct as any).handler;

    const result = await handler(ctx, { productId: 'prod_123' });
    expect(result.id).toBe('prod_123');
    expect(result.name).toBe('Test Product');
  });

  it('listProducts should return product list', async () => {
    const ctx = createMockActionCtx();
    const handler = (products.listProducts as any).handler;

    const result = await handler(ctx, { limit: 10, offset: 0 });
    expect(result.data).toEqual([]);
  });

  it('updateProduct should update product and sync to DB', async () => {
    const ctx = createMockActionCtx();
    const handler = (products.updateProduct as any).handler;

    const result = await handler(ctx, {
      productId: 'prod_123',
      name: 'Updated Product',
      price: 2000,
    });

    expect(result.id).toBe('prod_123');
    expect(result.name).toBe('Updated Product');
    expect(ctx.runMutation).toHaveBeenCalled();
  });
});

describe('Subscription Action Handlers', () => {
  it('getSubscription should return subscription details', async () => {
    const ctx = createMockActionCtx();
    const handler = (subscriptions.getSubscription as any).handler;

    const result = await handler(ctx, { subscriptionId: 'sub_123' });
    expect(result.id).toBe('sub_123');
    expect(result.status).toBe('active');
  });

  it('listSubscriptions should return subscriptions', async () => {
    const ctx = createMockActionCtx();
    const handler = (subscriptions.listSubscriptions as any).handler;

    const result = await handler(ctx, { customerId: 'cust_1', limit: 10 });
    expect(result.data).toEqual([]);
  });

  it('updateSubscription should update and sync', async () => {
    const ctx = createMockActionCtx();
    const handler = (subscriptions.updateSubscription as any).handler;

    const result = await handler(ctx, {
      subscriptionId: 'sub_123',
      cancelAtPeriodEnd: true,
    });

    expect(result.id).toBe('sub_123');
    expect(ctx.runMutation).toHaveBeenCalled();
  });

  it('cancelSubscription should cancel and sync', async () => {
    const ctx = createMockActionCtx();
    const handler = (subscriptions.cancelSubscription as any).handler;

    const result = await handler(ctx, { subscriptionId: 'sub_123' });

    expect(result.id).toBe('sub_123');
    expect(result.status).toBe('canceled');
    expect(ctx.runMutation).toHaveBeenCalled();
  });
});
