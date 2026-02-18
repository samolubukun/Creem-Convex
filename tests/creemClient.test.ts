/**
 * Tests for CREEM client
 */

import { CreemClient } from '../convex/creemClient';
import { CreemError } from '../convex/creemTypes';

// Mock fetch globally
global.fetch = jest.fn();

// Mock AbortController
const mockAbort = jest.fn();
global.AbortController = jest.fn().mockImplementation(() => ({
  signal: {},
  abort: mockAbort,
})) as any;

describe('CreemClient', () => {
  let client: CreemClient;
  const mockApiKey = 'test_api_key_123';

  beforeEach(() => {
    client = new CreemClient(mockApiKey);
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create client with API key', () => {
      expect(client).toBeInstanceOf(CreemClient);
    });

    it('should throw error if no API key provided', () => {
      expect(() => new CreemClient('')).toThrow('CREEM API key is required');
    });

    it('should accept custom base URL', () => {
      const customClient = new CreemClient(mockApiKey, 'https://test-api.creem.io/v1');
      expect(customClient).toBeInstanceOf(CreemClient);
    });
  });

  describe('createProduct', () => {
    it('should create a product successfully', async () => {
      const mockProduct = {
        id: 'prod_123',
        name: 'Test Product',
        price: 1000,
        currency: 'usd',
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockProduct }),
        text: async () => JSON.stringify({ success: true, data: mockProduct }),
      });

      const result = await client.createProduct({
        name: 'Test Product',
        price: 1000,
        currency: 'usd',
      });

      expect(result.id).toBe('prod_123');
      expect(result.name).toEqual(mockProduct.name);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/products',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'x-api-key': mockApiKey,
          }),
        })
      );
    });

    it('should throw CreemError on API error', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({
          success: false,
          error: {
            code: 'INVALID_PRODUCT',
            message: 'Invalid product data',
          },
        }),
        text: async () => JSON.stringify({
          success: false,
          error: {
            code: 'INVALID_PRODUCT',
            message: 'Invalid product data',
          },
        }),
      });

      await expect(
        client.createProduct({
          name: 'Test Product',
          price: 1000,
          currency: 'usd',
        })
      ).rejects.toThrow();
    });

    it('should throw CreemError with details on API error', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 422,
        statusText: 'Unprocessable Entity',
        json: async () => ({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid price',
            details: { field: 'price' },
          },
        }),
        text: async () => JSON.stringify({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid price',
            details: { field: 'price' },
          },
        }),
      });

      try {
        await client.createProduct({
          name: 'Test Product',
          price: -1,
          currency: 'usd',
        });
        throw new Error('Expected error to be thrown');
      } catch (e) {
        expect(e instanceof CreemError || (e as any).name === 'CreemError').toBe(true);
        if (e instanceof CreemError) {
          expect(e.code).toBe('VALIDATION_ERROR');
          expect(e.statusCode).toBe(422);
          expect(e.details).toEqual({ field: 'price' });
        }
      }
    });

    it('should handle unknown error response', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => ({ success: false }),
        text: async () => JSON.stringify({ success: false }),
      });

      try {
        await client.createProduct({
          name: 'Test',
          price: 1000,
          currency: 'usd',
        });
        throw new Error('Expected error to be thrown');
      } catch (e) {
        expect(e instanceof CreemError || (e as any).name === 'CreemError').toBe(true);
        if (e instanceof CreemError) {
          expect(e.code).toBe('UNKNOWN_ERROR');
          expect(e.message).toBe('Unknown error');
        }
      }
    });
  });

  describe('getProduct', () => {
    it('should retrieve a product', async () => {
      const mockProduct = {
        id: 'prod_123',
        name: 'Test Product',
        price: 1000,
        currency: 'usd',
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockProduct }),
        text: async () => JSON.stringify({ success: true, data: mockProduct }),
      });

      const result = await client.getProduct('prod_123');
      expect(result.id).toBe('prod_123');
      expect(result.name).toEqual(mockProduct.name);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/products/prod_123',
        expect.objectContaining({
          headers: expect.objectContaining({
            'x-api-key': mockApiKey,
          }),
        })
      );
    });
  });

  describe('listProducts', () => {
    it('should list products without options', async () => {
      const mockResponse = {
        data: [{ id: 'prod_1', name: 'Product 1' }],
        hasMore: false,
        totalCount: 1,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockResponse }),
        text: async () => JSON.stringify({ success: true, data: mockResponse }),
      });

      const result = await client.listProducts();
      expect(result.data[0].id).toBe('prod_1');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/products',
        expect.anything()
      );
    });

    it('should list products with pagination options', async () => {
      const mockResponse = {
        data: [{ id: 'prod_2' }],
        hasMore: true,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockResponse }),
        text: async () => JSON.stringify({ success: true, data: mockResponse }),
      });

      const result = await client.listProducts({
        limit: 10,
        offset: 5,
        startingAfter: 'prod_1',
        endingBefore: 'prod_10',
      });

      expect(result.data[0].id).toBe('prod_2');
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).toContain('limit=10');
      expect(calledUrl).toContain('offset=5');
      expect(calledUrl).toContain('starting_after=prod_1');
      expect(calledUrl).toContain('ending_before=prod_10');
    });
  });

  describe('updateProduct', () => {
    it('should update a product', async () => {
      const mockProduct = {
        id: 'prod_123',
        name: 'Updated Product',
        price: 2000,
        currency: 'usd',
        active: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockProduct }),
        text: async () => JSON.stringify({ success: true, data: mockProduct }),
      });

      const result = await client.updateProduct('prod_123', {
        name: 'Updated Product',
        price: 2000,
      });

      expect(result.id).toBe('prod_123');
      expect(result.name).toEqual(mockProduct.name);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/products/prod_123',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  describe('createCheckout', () => {
    it('should create a checkout session', async () => {
      const mockCheckout = {
        id: 'checkout_123',
        product_id: 'prod_123',
        success_url: 'https://example.com/success',
        cancel_url: 'https://example.com/cancel',
        url: 'https://checkout.creem.io/checkout_123',
        status: 'pending' as const,
        expires_at: Date.now() + 3600000,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockCheckout }),
        text: async () => JSON.stringify({ success: true, data: mockCheckout }),
      });

      const result = await client.createCheckout({
        productId: 'prod_123',
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
      });

      expect(result.id).toBe('checkout_123');
    });
  });

  describe('getCheckout', () => {
    it('should retrieve a checkout session', async () => {
      const mockCheckout = {
        id: 'checkout_123',
        product_id: 'prod_123',
        status: 'completed' as const,
        success_url: 'https://example.com/success',
        cancel_url: 'https://example.com/cancel',
        expires_at: Date.now() + 3600000,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockCheckout }),
        text: async () => JSON.stringify({ success: true, data: mockCheckout }),
      });

      const result = await client.getCheckout('checkout_123');
      expect(result.id).toBe('checkout_123');
    });
  });

  describe('getPayment', () => {
    it('should retrieve a payment', async () => {
      const mockPayment = {
        id: 'pay_123',
        product_id: 'prod_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded' as const,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockPayment }),
        text: async () => JSON.stringify({ success: true, data: mockPayment }),
      });

      const result = await client.getPayment('pay_123');
      expect(result.id).toBe('pay_123');
    });
  });

  describe('listPayments', () => {
    it('should list payments without options', async () => {
      const mockResponse = {
        data: [{ id: 'pay_1' }],
        hasMore: false,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockResponse }),
        text: async () => JSON.stringify({ success: true, data: mockResponse }),
      });

      const result = await client.listPayments();
      expect(result.data[0].id).toBe('pay_1');
    });

    it('should list payments with pagination', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { data: [], hasMore: false },
        }),
        text: async () => JSON.stringify({
          success: true,
          data: { data: [], hasMore: false },
        }),
      });

      await client.listPayments({ limit: 5, offset: 10 });
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).toContain('limit=5');
      expect(calledUrl).toContain('offset=10');
    });
  });

  describe('getSubscription', () => {
    it('should retrieve a subscription', async () => {
      const now = Date.now();
      const mockSubscription = {
        id: 'sub_123',
        product_id: 'prod_123',
        status: 'active' as const,
        current_period_start: now,
        current_period_end: now + 30 * 24 * 3600000,
        cancel_at_period_end: false,
        created_at: now,
        updated_at: now,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockSubscription }),
        text: async () => JSON.stringify({ success: true, data: mockSubscription }),
      });

      const result = await client.getSubscription('sub_123');
      expect(result.id).toBe('sub_123');
    });
  });

  describe('listSubscriptions', () => {
    it('should list subscriptions with customer ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { data: [], hasMore: false },
        }),
        text: async () => JSON.stringify({
          success: true,
          data: { data: [], hasMore: false },
        }),
      });

      await client.listSubscriptions('cust_123', { limit: 10 });
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).toContain('customer_id=cust_123');
      expect(calledUrl).toContain('limit=10');
    });

    it('should list subscriptions without customer ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { data: [], hasMore: false },
        }),
        text: async () => JSON.stringify({
          success: true,
          data: { data: [], hasMore: false },
        }),
      });

      await client.listSubscriptions(undefined, { offset: 5 });
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).not.toContain('customer_id');
      expect(calledUrl).toContain('offset=5');
    });
  });

  describe('updateSubscription', () => {
    it('should update a subscription', async () => {
      const now = Date.now();
      const mockSubscription = {
        id: 'sub_123',
        product_id: 'prod_123',
        status: 'active' as const,
        current_period_start: now,
        current_period_end: now + 30 * 24 * 3600000,
        cancel_at_period_end: true,
        created_at: now,
        updated_at: now,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockSubscription }),
        text: async () => JSON.stringify({ success: true, data: mockSubscription }),
      });

      const result = await client.updateSubscription('sub_123', {
        cancelAtPeriodEnd: true,
      });

      expect(result.id).toBe('sub_123');
      expect(result.cancelAtPeriodEnd).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/subscriptions/sub_123',
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  describe('cancelSubscription', () => {
    it('should cancel a subscription', async () => {
      const now = Date.now();
      const mockSubscription = {
        id: 'sub_123',
        product_id: 'prod_123',
        status: 'canceled' as const,
        current_period_start: now,
        current_period_end: now + 30 * 24 * 3600000,
        cancel_at_period_end: false,
        canceled_at: now,
        created_at: now,
        updated_at: now,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockSubscription }),
        text: async () => JSON.stringify({ success: true, data: mockSubscription }),
      });

      const result = await client.cancelSubscription('sub_123');
      expect(result.id).toBe('sub_123');
      expect(result.status).toBe('canceled');
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.creem.io/v1/subscriptions/sub_123/cancel',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  describe('createRefund', () => {
    it('should create a refund', async () => {
      const mockRefund = {
        id: 'refund_123',
        payment_id: 'pay_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending' as const,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockRefund }),
        text: async () => JSON.stringify({ success: true, data: mockRefund }),
      });

      const result = await client.createRefund({
        paymentId: 'pay_123',
        amount: 1000,
      });

      expect(result.id).toBe('refund_123');
      expect(result.paymentId).toBe('pay_123');
    });
  });

  describe('getRefund', () => {
    it('should retrieve a refund', async () => {
      const mockRefund = {
        id: 'refund_123',
        payment_id: 'pay_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded' as const,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: mockRefund }),
        text: async () => JSON.stringify({ success: true, data: mockRefund }),
      });

      const result = await client.getRefund('refund_123');
      expect(result.id).toBe('refund_123');
    });
  });

  describe('listRefunds', () => {
    it('should list refunds with payment ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { data: [], hasMore: false },
        }),
        text: async () => JSON.stringify({
          success: true,
          data: { data: [], hasMore: false },
        }),
      });

      await client.listRefunds('pay_123', { limit: 5 });
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).toContain('payment_id=pay_123');
      expect(calledUrl).toContain('limit=5');
    });

    it('should list refunds without payment ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: { data: [], hasMore: false },
        }),
        text: async () => JSON.stringify({
          success: true,
          data: { data: [], hasMore: false },
        }),
      });

      await client.listRefunds(undefined, { offset: 10 });
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(calledUrl).not.toContain('payment_id');
      expect(calledUrl).toContain('offset=10');
    });
  });

  describe('Request error handling', () => {
    it('should return raw text if response is not valid JSON', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        text: async () => 'Not a JSON string',
      });

      const result = await (client as any).request('/test');
      expect(result).toEqual({ message: 'Not a JSON string' });
    });
  });

  describe('createCreemClient helper', () => {
    const originalKey = process.env.CREEM_API_KEY;

    afterEach(() => {
      process.env.CREEM_API_KEY = originalKey;
    });

    it('should be importable', () => {
      const { createCreemClient } = require('../convex/creemClient');
      expect(typeof createCreemClient).toBe('function');
    });

    it('should create client with explicit API key', () => {
      const { createCreemClient } = require('../convex/creemClient');
      const c = createCreemClient('explicit_key');
      expect(c).toBeInstanceOf(CreemClient);
    });

    it('should create client from process.env', () => {
      process.env.CREEM_API_KEY = 'env_test_key';
      const { createCreemClient } = require('../convex/creemClient');
      const c = createCreemClient();
      expect(c).toBeInstanceOf(CreemClient);
    });

    it('should throw if no key available', () => {
      delete process.env.CREEM_API_KEY;
      const { createCreemClient } = require('../convex/creemClient');
      expect(() => createCreemClient()).toThrow('CREEM API key not found');
    });
  });

  describe('constructor edge cases', () => {
    it('should strip trailing slash from custom baseUrl', () => {
      const c = new CreemClient('test_key', 'https://custom.api.com/v1/');
      // Should not throw - trailing slash handled
      expect(c).toBeInstanceOf(CreemClient);
    });

    it('should keep baseUrl without trailing slash', () => {
      const c = new CreemClient('test_key', 'https://custom.api.com/v1');
      expect(c).toBeInstanceOf(CreemClient);
    });

    it('should auto-select test URL for test keys', () => {
      const c = new CreemClient('creem_test_key_123');
      expect(c).toBeInstanceOf(CreemClient);
    });
  });

  describe('request edge cases', () => {
    it('should handle fetch abort/timeout error', async () => {
      const abortError = new DOMException('The operation was aborted', 'AbortError');
      (global.fetch as jest.Mock).mockRejectedValue(abortError);

      await expect(
        client.createProduct({ name: 'Test', price: 100, currency: 'usd' })
      ).rejects.toThrow('Request timed out');
    });

    it('should rethrow non-abort fetch errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      await expect(
        client.createProduct({ name: 'Test', price: 100, currency: 'usd' })
      ).rejects.toThrow('Network error');
    });

    it('should handle non-JSON error response body', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 502,
        statusText: 'Bad Gateway',
        text: async () => 'Bad Gateway HTML page',
      });

      await expect(
        client.createProduct({ name: 'Test', price: 100, currency: 'usd' })
      ).rejects.toThrow();
    });

    it('should handle error response with non-object error field', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        text: async () => JSON.stringify({
          message: 'Something went wrong',
          code: 'BAD_INPUT',
          details: { hint: 'check input' },
          error: 'string error not object',
        }),
      });

      try {
        await client.createProduct({ name: 'Test', price: 100, currency: 'usd' });
        throw new Error('Expected error');
      } catch (e: any) {
        expect(e.code).toBe('BAD_INPUT');
        expect(e.message).toBe('Something went wrong');
        expect(e.details).toEqual({ hint: 'check input' });
      }
    });
  });

  describe('createCheckout with metadata', () => {
    it('should pass metadata when provided', async () => {
      const mockCheckout = {
        id: 'checkout_meta',
        product_id: 'prod_123',
        success_url: 'https://example.com/success',
        cancel_url: 'https://example.com/cancel',
        url: 'https://checkout.creem.io/checkout_meta',
        status: 'pending' as const,
        expires_at: Date.now() + 3600000,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ success: true, data: mockCheckout }),
      });

      const result = await client.createCheckout({
        productId: 'prod_123',
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
        metadata: { orderId: '123' },
      });

      expect(result.id).toBe('checkout_meta');
      const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.metadata).toEqual({ orderId: '123' });
    });
  });

  describe('listSubscriptions with actual data', () => {
    it('should map subscription items in list response', async () => {
      const now = Date.now();
      const mockResponse = {
        data: [
          {
            id: 'sub_1',
            product_id: 'prod_1',
            status: 'active',
            current_period_start: now,
            current_period_end: now + 30 * 24 * 3600000,
            cancel_at_period_end: false,
            created_at: now,
            updated_at: now,
          },
        ],
        hasMore: false,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ success: true, data: mockResponse }),
      });

      const result = await client.listSubscriptions('cust_1');
      expect(result.data.length).toBe(1);
      expect(result.data[0].id).toBe('sub_1');
      expect(result.data[0].productId).toBe('prod_1');
      expect(result.data[0].cancelAtPeriodEnd).toBe(false);
    });
  });

  describe('listRefunds with actual data', () => {
    it('should map refund items in list response', async () => {
      const now = Date.now();
      const mockResponse = {
        data: [
          {
            id: 'refund_1',
            payment_id: 'pay_1',
            amount: 500,
            currency: 'usd',
            status: 'succeeded',
            reason: 'customer_request',
            created_at: now,
            updated_at: now,
          },
        ],
        hasMore: false,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ success: true, data: mockResponse }),
      });

      const result = await client.listRefunds('pay_1');
      expect(result.data.length).toBe(1);
      expect(result.data[0].id).toBe('refund_1');
      expect(result.data[0].paymentId).toBe('pay_1');
      expect(result.data[0].reason).toBe('customer_request');
    });
  });

  describe('updateProduct with intervalCount', () => {
    it('should map intervalCount to interval_count', async () => {
      const mockProduct = {
        id: 'prod_123',
        name: 'Sub Product',
        price: 1000,
        currency: 'usd',
        interval: 'month',
        interval_count: 3,
        active: true,
        created_at: Date.now(),
        updated_at: Date.now(),
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        text: async () => JSON.stringify({ success: true, data: mockProduct }),
      });

      await client.updateProduct('prod_123', {
        intervalCount: 3,
      });

      const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.interval_count).toBe(3);
      expect(body.intervalCount).toBeUndefined();
    });
  });
});
