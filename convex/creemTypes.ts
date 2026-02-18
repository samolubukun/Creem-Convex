/**
 * TypeScript types for CREEM API integration
 * Based on CREEM API documentation
 */

// Payment status types
export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded';

// Subscription status types
export type SubscriptionStatus =
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'paused'
  | 'trialing';

// Billing interval types
export type BillingInterval = 'day' | 'week' | 'month' | 'year' | 'one_time';

// Product type
export interface CreemProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval?: BillingInterval;
  intervalCount?: number;
  metadata?: Record<string, any>;
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

// Customer information
export interface CustomerInfo {
  name?: string;
  email?: string;
  phone?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

// Payment type
export interface CreemPayment {
  id: string;
  checkoutId?: string;
  customerId?: string;
  productId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  customerInfo?: CustomerInfo;
  metadata?: Record<string, any>;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

// Subscription type
export interface CreemSubscription {
  id: string;
  customerId?: string;
  productId: string;
  paymentId?: string;
  status: SubscriptionStatus;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  canceledAt?: number;
  cancelAtPeriodEnd: boolean;
  trialStart?: number;
  trialEnd?: number;
  metadata?: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

// Checkout session type
export interface CreemCheckoutSession {
  id: string;
  productId: string;
  customerId?: string;
  successUrl: string;
  cancelUrl: string;
  url?: string;
  status: 'pending' | 'completed' | 'expired' | 'canceled';
  metadata?: Record<string, any>;
  expiresAt: number;
  createdAt: number;
  updatedAt: number;
}

// Refund type
export interface CreemRefund {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason?: string;
  status: 'pending' | 'succeeded' | 'failed' | 'canceled';
  metadata?: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

// Webhook event types (matches Creem API: https://docs.creem.io/code/webhooks)
export type WebhookEventType =
  | 'checkout.completed'
  | 'subscription.active'
  | 'subscription.paid'
  | 'subscription.canceled'
  | 'subscription.scheduled_cancel'
  | 'subscription.past_due'
  | 'subscription.expired'
  | 'subscription.update'
  | 'subscription.trialing'
  | 'subscription.paused'
  | 'refund.created'
  | 'dispute.created';

// Webhook event structure
export interface WebhookEvent<T = any> {
  id: string;
  type: WebhookEventType;
  data: T;
  createdAt: number;
}

// API request types
export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval?: BillingInterval;
  intervalCount?: number;
  metadata?: Record<string, any>;
}

export interface CreateCheckoutRequest {
  productId: string;
  successUrl: string;
  cancelUrl?: string;
  customerId?: string;
  customerEmail?: string;
  requestId?: string;
  discountCode?: string;
  units?: number;
  metadata?: Record<string, any>;
  expiresInMinutes?: number;
}

export interface CreateRefundRequest {
  paymentId: string;
  amount?: number;
  reason?: string;
  metadata?: Record<string, any>;
}

export interface UpdateSubscriptionRequest {
  cancelAtPeriodEnd?: boolean;
  metadata?: Record<string, any>;
}

// API response types
export interface CreemApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Error types
export class CreemError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'CreemError';
  }
}

// Webhook verification result
export interface WebhookVerificationResult {
  verified: boolean;
  event?: WebhookEvent;
  error?: string;
}

// Configuration types
export interface CreemConfig {
  apiKey: string;
  webhookSecret?: string;
  apiBaseUrl?: string;
}

// List/pagination types
export interface ListOptions {
  limit?: number;
  offset?: number;
  startingAfter?: string;
  endingBefore?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  totalCount?: number;
}

// Internal database types (matching Convex schema)
export interface DbProduct {
  _id: string;
  _creationTime: number;
  creemProductId: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  interval?: BillingInterval;
  intervalCount?: number;
  metadata?: any;
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DbPayment {
  _id: string;
  _creationTime: number;
  creemPaymentId: string;
  creemCheckoutId?: string;
  userId?: string;
  email?: string;
  productId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  metadata?: any;
  customerInfo?: CustomerInfo;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

export interface DbSubscription {
  _id: string;
  _creationTime: number;
  creemSubscriptionId: string;
  userId?: string;
  email?: string;
  productId: string;
  paymentId?: string;
  status: SubscriptionStatus;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  canceledAt?: number;
  cancelAtPeriodEnd: boolean;
  trialStart?: number;
  trialEnd?: number;
  metadata?: any;
  createdAt: number;
  updatedAt: number;
}

export interface DbCheckoutSession {
  _id: string;
  _creationTime: number;
  creemCheckoutId: string;
  userId?: string;
  productId: string;
  status: 'pending' | 'completed' | 'expired' | 'canceled';
  successUrl: string;
  cancelUrl: string;
  checkoutUrl?: string;
  metadata?: any;
  expiresAt: number;
  createdAt: number;
  updatedAt: number;
}

export interface DbRefund {
  _id: string;
  _creationTime: number;
  creemRefundId: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason?: string;
  status: 'pending' | 'succeeded' | 'failed' | 'canceled';
  metadata?: any;
  createdAt: number;
  updatedAt: number;
}

export interface DbWebhookEvent {
  _id: string;
  _creationTime: number;
  creemEventId: string;
  eventType: string;
  processed: boolean;
  payload: any;
  error?: string;
  createdAt: number;
  processedAt?: number;
}
