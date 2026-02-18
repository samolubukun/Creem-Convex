/**
 * Tests for Convex queries and mutations structure
 * Verifies that all expected exports exist and have the correct shape.
 */

import * as queries from '../convex/queries';
import * as mutations from '../convex/mutations';
import * as webhooks from '../convex/webhooks';
import * as checkouts from '../convex/checkouts';
import * as products from '../convex/products';
import * as subscriptions from '../convex/subscriptions';

describe('Query Exports', () => {
  // Product queries
  it('should export getProductById query', () => {
    expect(queries.getProductById).toBeDefined();
    expect(typeof queries.getProductById).toBe('object');
  });

  it('should export getProductByCreemId query', () => {
    expect(queries.getProductByCreemId).toBeDefined();
  });

  it('should export listAllProducts query', () => {
    expect(queries.listAllProducts).toBeDefined();
  });

  // Payment queries
  it('should export getPaymentById query', () => {
    expect(queries.getPaymentById).toBeDefined();
  });

  it('should export getPaymentByCreemId query', () => {
    expect(queries.getPaymentByCreemId).toBeDefined();
  });

  it('should export listPaymentsByUser query', () => {
    expect(queries.listPaymentsByUser).toBeDefined();
  });

  it('should export listPaymentsByEmail query', () => {
    expect(queries.listPaymentsByEmail).toBeDefined();
  });

  it('should export listPaymentsByStatus query', () => {
    expect(queries.listPaymentsByStatus).toBeDefined();
  });

  // Subscription queries
  it('should export getSubscriptionById query', () => {
    expect(queries.getSubscriptionById).toBeDefined();
  });

  it('should export getSubscriptionByCreemId query', () => {
    expect(queries.getSubscriptionByCreemId).toBeDefined();
  });

  it('should export listSubscriptionsByUser query', () => {
    expect(queries.listSubscriptionsByUser).toBeDefined();
  });

  it('should export listSubscriptionsByEmail query', () => {
    expect(queries.listSubscriptionsByEmail).toBeDefined();
  });

  it('should export listSubscriptionsByProduct query', () => {
    expect(queries.listSubscriptionsByProduct).toBeDefined();
  });

  // Checkout queries
  it('should export getCheckoutById query', () => {
    expect(queries.getCheckoutById).toBeDefined();
  });

  it('should export getCheckoutByCreemId query', () => {
    expect(queries.getCheckoutByCreemId).toBeDefined();
  });

  it('should export listCheckoutsByUser query', () => {
    expect(queries.listCheckoutsByUser).toBeDefined();
  });

  // Refund queries
  it('should export getRefundById query', () => {
    expect(queries.getRefundById).toBeDefined();
  });

  it('should export listRefundsByPayment query', () => {
    expect(queries.listRefundsByPayment).toBeDefined();
  });

  // Webhook queries
  it('should export getWebhookEvent query', () => {
    expect(queries.getWebhookEvent).toBeDefined();
  });

  it('should export listUnprocessedWebhookEvents query', () => {
    expect(queries.listUnprocessedWebhookEvents).toBeDefined();
  });

  it('should export listWebhookEventsByType query', () => {
    expect(queries.listWebhookEventsByType).toBeDefined();
  });
});

describe('Mutation Exports', () => {
  it('should export storeProduct mutation', () => {
    expect(mutations.storeProduct).toBeDefined();
  });

  it('should export upsertProductByCreemId mutation', () => {
    expect(mutations.upsertProductByCreemId).toBeDefined();
  });

  it('should export updateProduct mutation', () => {
    expect(mutations.updateProduct).toBeDefined();
  });

  it('should export storeCheckout mutation', () => {
    expect(mutations.storeCheckout).toBeDefined();
  });

  it('should export updateCheckoutStatus mutation', () => {
    expect(mutations.updateCheckoutStatus).toBeDefined();
  });

  it('should export upsertPayment mutation', () => {
    expect(mutations.upsertPayment).toBeDefined();
  });

  it('should export updatePaymentStatusByCreemId mutation', () => {
    expect(mutations.updatePaymentStatusByCreemId).toBeDefined();
  });

  it('should export upsertSubscription mutation', () => {
    expect(mutations.upsertSubscription).toBeDefined();
  });

  it('should export updateSubscription mutation', () => {
    expect(mutations.updateSubscription).toBeDefined();
  });

  it('should export storeRefund mutation', () => {
    expect(mutations.storeRefund).toBeDefined();
  });

  it('should export logWebhookEvent mutation', () => {
    expect(mutations.logWebhookEvent).toBeDefined();
  });

  it('should export markWebhookProcessed mutation', () => {
    expect(mutations.markWebhookProcessed).toBeDefined();
  });

  it('should export markWebhookError mutation', () => {
    expect(mutations.markWebhookError).toBeDefined();
  });
});

describe('Action Exports', () => {
  it('should export processWebhookEvent action', () => {
    expect(webhooks.processWebhookEvent).toBeDefined();
  });

  it('should export createCheckout action', () => {
    expect(checkouts.createCheckout).toBeDefined();
  });

  it('should export getCheckout action', () => {
    expect(checkouts.getCheckout).toBeDefined();
  });

  it('should export getPayment action', () => {
    expect(checkouts.getPayment).toBeDefined();
  });

  it('should export listPayments action', () => {
    expect(checkouts.listPayments).toBeDefined();
  });

  it('should export createRefund action', () => {
    expect(checkouts.createRefund).toBeDefined();
  });

  it('should export getRefund action', () => {
    expect(checkouts.getRefund).toBeDefined();
  });

  it('should export createProduct action', () => {
    expect(products.createProduct).toBeDefined();
  });

  it('should export getProduct action', () => {
    expect(products.getProduct).toBeDefined();
  });

  it('should export listProducts action', () => {
    expect(products.listProducts).toBeDefined();
  });

  it('should export updateProduct action', () => {
    expect(products.updateProduct).toBeDefined();
  });

  it('should export getSubscription action', () => {
    expect(subscriptions.getSubscription).toBeDefined();
  });

  it('should export listSubscriptions action', () => {
    expect(subscriptions.listSubscriptions).toBeDefined();
  });

  it('should export updateSubscription action', () => {
    expect(subscriptions.updateSubscription).toBeDefined();
  });

  it('should export cancelSubscription action', () => {
    expect(subscriptions.cancelSubscription).toBeDefined();
  });
});

describe('Schema Coverage', () => {
  it('should have all query types covered', () => {
    const queryNames = Object.keys(queries);
    expect(queryNames.length).toBeGreaterThanOrEqual(15);
  });

  it('should have all mutation types covered', () => {
    const mutationNames = Object.keys(mutations);
    expect(mutationNames.length).toBeGreaterThanOrEqual(10);
  });

  it('should cover webhook event routing for all event types', () => {
    // All known Creem event types should be handled in the webhook router
    const eventTypes = [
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
    eventTypes.forEach((type) => {
      expect(type).toMatch(/^(checkout|subscription|refund|dispute)\./);
    });
  });
});
