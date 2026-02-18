/**
 * CREEM API client wrapper with error handling
 */

import {
  CreemProduct,
  CreemPayment,
  CreemCheckoutSession,
  CreemSubscription,
  CreemRefund,
  CreateProductRequest,
  CreateCheckoutRequest,
  CreateRefundRequest,
  UpdateSubscriptionRequest,
  CreemError,
  PaginatedResponse,
  ListOptions,
} from './creemTypes';

export class CreemClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl?: string) {
    if (!apiKey) {
      throw new Error('CREEM API key is required');
    }
    this.apiKey = apiKey.trim();

    if (baseUrl) {
      this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    } else {
      // Automatically select base URL based on API key prefix
      const isTestKey = this.apiKey.startsWith('creem_test');
      this.baseUrl = isTestKey
        ? 'https://test-api.creem.io/v1'
        : 'https://api.creem.io/v1';
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json',
          'User-Agent': 'Convex-Creem-Integration/1.0',
          ...options.headers,
        },
      });
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new CreemError('Request timed out', 'TIMEOUT', 408);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }

    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { message: text };
    }

    if (!response.ok) {
      console.error('CREEM API Debug:', {
        url,
        requestHeaders: {
          'x-api-key': this.apiKey ? `${this.apiKey.substring(0, 10)}...` : 'MISSING',
          'Content-Type': 'application/json',
        },
        status: response.status,
        statusText: response.statusText,
        responseData: data
      });
      const errObj = typeof data.error === 'object' ? data.error : undefined;
      throw new CreemError(
        errObj?.message || data.message || 'Unknown error',
        errObj?.code || data.code || 'UNKNOWN_ERROR',
        response.status,
        errObj?.details || data.details
      );
    }

    // Official component documentation suggests data might be wrapped or unwrapped
    // Based on raw fetch, it's unwrapped for product search
    return (data.data !== undefined && data.success !== undefined) ? data.data : data;
  }

  // Product operations
  async createProduct(request: CreateProductRequest): Promise<CreemProduct> {
    const body = {
      name: request.name,
      description: request.description,
      price: request.price,
      currency: request.currency,
      interval: request.interval,
      interval_count: request.intervalCount,
      metadata: request.metadata,
    };

    const response = await this.request<any>('/products', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapProduct(response);
  }

  async getProduct(productId: string): Promise<CreemProduct> {
    const response = await this.request<any>(`/products/${productId}`);
    return this.mapProduct(response);
  }

  async listProducts(options?: ListOptions): Promise<PaginatedResponse<CreemProduct>> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());
    if (options?.startingAfter) params.append('starting_after', options.startingAfter);
    if (options?.endingBefore) params.append('ending_before', options.endingBefore);

    const query = params.toString() ? `?${params.toString()}` : '';
    // Use /products as per official API documentation for listing products
    const response = await this.request<PaginatedResponse<any>>(`/products${query}`);
    return {
      ...response,
      data: response.data.map((item: any) => this.mapProduct(item)),
    };
  }

  async updateProduct(
    productId: string,
    updates: Partial<CreateProductRequest>
  ): Promise<CreemProduct> {
    const body: any = { ...updates };
    if (updates.intervalCount !== undefined) {
      body.interval_count = updates.intervalCount;
      delete body.intervalCount;
    }

    const response = await this.request<any>(`/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return this.mapProduct(response);
  }

  // Checkout operations
  async createCheckout(request: CreateCheckoutRequest): Promise<CreemCheckoutSession> {
    const body: any = {
      product_id: request.productId,
    }

    if (request.successUrl) {
      body.success_url = request.successUrl;
    }

    if (request.cancelUrl) {
      body.cancel_url = request.cancelUrl;
    }

    if (request.customerEmail) {
      body.customer = { email: request.customerEmail };
    }

    if (request.requestId) {
      body.request_id = request.requestId;
    }

    if (request.discountCode) {
      body.discount_code = request.discountCode;
    }

    if (request.units) {
      body.units = request.units;
    }

    if (request.metadata) {
      body.metadata = request.metadata;
    }

    const response = await this.request<any>('/checkouts', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return this.mapCheckout(response);
  }

  async getCheckout(checkoutId: string): Promise<CreemCheckoutSession> {
    const response = await this.request<any>(`/checkouts/${checkoutId}`);
    return this.mapCheckout(response);
  }

  // Payment operations
  async getPayment(paymentId: string): Promise<CreemPayment> {
    const response = await this.request<any>(`/payments/${paymentId}`);
    return this.mapPayment(response);
  }

  async listPayments(options?: ListOptions): Promise<PaginatedResponse<CreemPayment>> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await this.request<PaginatedResponse<any>>(`/payments${query}`);
    return {
      ...response,
      data: response.data.map((item: any) => this.mapPayment(item)),
    };
  }

  // Subscription operations
  async getSubscription(subscriptionId: string): Promise<CreemSubscription> {
    const response = await this.request<any>(`/subscriptions/${subscriptionId}`);
    return this.mapSubscription(response);
  }

  async listSubscriptions(
    customerId?: string,
    options?: ListOptions
  ): Promise<PaginatedResponse<CreemSubscription>> {
    const params = new URLSearchParams();
    if (customerId) params.append('customer_id', customerId);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await this.request<PaginatedResponse<any>>(`/subscriptions${query}`);
    return {
      ...response,
      data: response.data.map((item: any) => this.mapSubscription(item)),
    };
  }

  async updateSubscription(
    subscriptionId: string,
    updates: UpdateSubscriptionRequest
  ): Promise<CreemSubscription> {
    const body: any = { ...updates };
    if (updates.cancelAtPeriodEnd !== undefined) {
      body.cancel_at_period_end = updates.cancelAtPeriodEnd;
      delete body.cancelAtPeriodEnd;
    }

    const response = await this.request<any>(`/subscriptions/${subscriptionId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return this.mapSubscription(response);
  }

  async cancelSubscription(subscriptionId: string): Promise<CreemSubscription> {
    const response = await this.request<any>(`/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
    });
    return this.mapSubscription(response);
  }

  // Refund operations
  async createRefund(request: CreateRefundRequest): Promise<CreemRefund> {
    const body = {
      payment_id: request.paymentId,
      amount: request.amount,
      reason: request.reason,
      metadata: request.metadata,
    };

    const response = await this.request<any>('/refunds', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      id: response.id,
      paymentId: response.payment_id,
      amount: response.amount,
      currency: response.currency,
      reason: response.reason,
      status: response.status,
      metadata: response.metadata,
      createdAt: response.created_at ? new Date(response.created_at).getTime() : Date.now(),
      updatedAt: response.updated_at ? new Date(response.updated_at).getTime() : Date.now(),
    };
  }

  async getRefund(refundId: string): Promise<CreemRefund> {
    return this.request<CreemRefund>(`/refunds/${refundId}`);
  }

  async listRefunds(
    paymentId?: string,
    options?: ListOptions
  ): Promise<PaginatedResponse<CreemRefund>> {
    const params = new URLSearchParams();
    if (paymentId) params.append('payment_id', paymentId);
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await this.request<PaginatedResponse<any>>(`/refunds${query}`);
    return {
      ...response,
      data: response.data.map((item: any) => this.mapRefund(item)),
    };
  }

  // Mapping helpers
  private mapProduct(p: any): CreemProduct {
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      currency: p.currency,
      interval: p.billing_type === 'onetime' ? 'one_time' : p.billing_period,
      intervalCount: p.interval_count || 1,
      metadata: p.metadata,
      active: p.status === 'active',
      createdAt: new Date(p.created_at || Date.now()).getTime(),
      updatedAt: new Date(p.updated_at || Date.now()).getTime(),
    };
  }

  private mapCheckout(c: any): CreemCheckoutSession {
    return {
      id: c.id,
      productId: c.product_id,
      customerId: c.customer_id,
      successUrl: c.success_url,
      cancelUrl: c.cancel_url,
      url: c.url || c.checkout_url,
      status: c.status,
      metadata: c.metadata,
      expiresAt: c.expires_at ? new Date(c.expires_at).getTime() : 0,
      createdAt: new Date(c.created_at || Date.now()).getTime(),
      updatedAt: new Date(c.updated_at || Date.now()).getTime(),
    };
  }

  private mapPayment(p: any): CreemPayment {
    return {
      id: p.id,
      checkoutId: p.checkout_id,
      customerId: p.customer_id,
      productId: p.product_id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      paymentMethod: p.payment_method,
      customerInfo: p.customer_info,
      metadata: p.metadata,
      createdAt: new Date(p.created_at || Date.now()).getTime(),
      updatedAt: new Date(p.updated_at || Date.now()).getTime(),
      completedAt: p.completed_at ? new Date(p.completed_at).getTime() : undefined,
    };
  }

  private mapSubscription(s: any): CreemSubscription {
    return {
      id: s.id,
      customerId: s.customer_id,
      productId: s.product_id,
      paymentId: s.payment_id,
      status: s.status,
      currentPeriodStart: new Date(s.current_period_start || Date.now()).getTime(),
      currentPeriodEnd: new Date(s.current_period_end || Date.now()).getTime(),
      canceledAt: s.canceled_at ? new Date(s.canceled_at).getTime() : undefined,
      cancelAtPeriodEnd: s.cancel_at_period_end,
      trialStart: s.trial_start ? new Date(s.trial_start).getTime() : undefined,
      trialEnd: s.trial_end ? new Date(s.trial_end).getTime() : undefined,
      metadata: s.metadata,
      createdAt: new Date(s.created_at || Date.now()).getTime(),
      updatedAt: new Date(s.updated_at || Date.now()).getTime(),
    };
  }

  private mapRefund(r: any): CreemRefund {
    return {
      id: r.id,
      paymentId: r.payment_id,
      amount: r.amount,
      currency: r.currency,
      reason: r.reason,
      status: r.status,
      metadata: r.metadata,
      createdAt: new Date(r.created_at || Date.now()).getTime(),
      updatedAt: new Date(r.updated_at || Date.now()).getTime(),
    };
  }
}

/**
 * Helper function to create a CREEM client from environment variables
 */
export function createCreemClient(apiKey?: string): CreemClient {
  const key = apiKey || process.env.CREEM_API_KEY;
  if (!key) {
    throw new Error(
      'CREEM API key not found. Set CREEM_API_KEY environment variable or pass apiKey parameter.'
    );
  }
  return new CreemClient(key);
}
