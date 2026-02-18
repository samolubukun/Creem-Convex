/**
 * React hooks for CREEM integration with Convex
 */

import { useQuery, useAction } from 'convex/react';
import { api } from '../convex/_generated/api';
import { Id } from '../convex/_generated/dataModel';
import { useState } from 'react';

/**
 * Hook for creating checkouts
 */
export function useCreemCheckout() {
  const createCheckoutAction = useAction(api.checkouts.createCheckout);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createCheckout = async (params: {
    productId: string;
    successUrl: string;
    cancelUrl?: string;
    userId?: string;
    customerEmail?: string;
    requestId?: string;
    discountCode?: string;
    units?: number;
    metadata?: any;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await createCheckoutAction(params);
      return result.checkoutUrl;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create checkout');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { createCheckout, isLoading, error };
}

/**
 * Hook for watching payment status with real-time updates
 */
export function usePaymentStatus(paymentId?: string) {
  return useQuery(
    api.queries.getPaymentByCreemId,
    paymentId ? { creemPaymentId: paymentId } : 'skip'
  );
}

/**
 * Hook for watching payment status by internal ID
 */
export function usePayment(paymentId?: Id<'payments'>) {
  return useQuery(
    api.queries.getPaymentById,
    paymentId ? { paymentId } : 'skip'
  );
}

/**
 * Hook for listing user payments with real-time updates
 */
export function useUserPayments(userId?: string, status?: string) {
  return useQuery(
    api.queries.listPaymentsByUser,
    userId ? { userId, status } : 'skip'
  );
}

/**
 * Hook for listing payments by email
 */
export function usePaymentsByEmail(email?: string, status?: string) {
  return useQuery(
    api.queries.listPaymentsByEmail,
    email ? { email, status } : 'skip'
  );
}

/**
 * Hook for watching subscription with real-time updates
 */
export function useSubscription(subscriptionId?: string) {
  return useQuery(
    api.queries.getSubscriptionByCreemId,
    subscriptionId ? { creemSubscriptionId: subscriptionId } : 'skip'
  );
}

/**
 * Hook for listing user subscriptions
 */
export function useUserSubscriptions(userId?: string, status?: string) {
  return useQuery(
    api.queries.listSubscriptionsByUser,
    userId ? { userId, status } : 'skip'
  );
}

/**
 * Hook for listing subscriptions by email
 */
export function useSubscriptionsByEmail(email?: string, status?: string) {
  return useQuery(
    api.queries.listSubscriptionsByEmail,
    email ? { email, status } : 'skip'
  );
}

/**
 * Hook for managing subscriptions
 */
export function useManageSubscription() {
  const updateAction = useAction(api.subscriptions.updateSubscription);
  const cancelAction = useAction(api.subscriptions.cancelSubscription);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const updateSubscription = async (
    subscriptionId: string,
    updates: { cancelAtPeriodEnd?: boolean; metadata?: any }
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      return await updateAction({ subscriptionId, ...updates });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update subscription');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubscription = async (subscriptionId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      return await cancelAction({ subscriptionId });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to cancel subscription');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { updateSubscription, cancelSubscription, isLoading, error };
}

/**
 * Hook for listing products
 */
export function useProducts(activeOnly = true) {
  return useQuery(api.queries.listAllProducts, { activeOnly });
}

/**
 * Hook for getting a single product
 */
export function useProduct(productId?: string) {
  return useQuery(
    api.queries.getProductByCreemId,
    productId ? { creemProductId: productId } : 'skip'
  );
}

/**
 * Hook for creating products
 */
export function useCreateProduct() {
  const createAction = useAction(api.products.createProduct);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createProduct = async (params: {
    name: string;
    description?: string;
    price: number;
    currency: string;
    interval?: 'day' | 'week' | 'month' | 'year' | 'one_time';
    intervalCount?: number;
    metadata?: any;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      return await createAction(params);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create product');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { createProduct, isLoading, error };
}

/**
 * Hook for creating refunds
 */
export function useCreateRefund() {
  const createRefundAction = useAction(api.checkouts.createRefund);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createRefund = async (params: {
    paymentId: string;
    amount?: number;
    reason?: string;
    metadata?: any;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      return await createRefundAction(params);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create refund');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { createRefund, isLoading, error };
}

/**
 * Hook for watching checkout session
 */
export function useCheckout(checkoutId?: string) {
  return useQuery(
    api.queries.getCheckoutByCreemId,
    checkoutId ? { creemCheckoutId: checkoutId } : 'skip'
  );
}

/**
 * Hook for listing user checkouts
 */
export function useUserCheckouts(userId?: string) {
  return useQuery(
    api.queries.listCheckoutsByUser,
    userId ? { userId } : 'skip'
  );
}

/**
 * Hook for getting refunds for a payment
 */
export function usePaymentRefunds(paymentId?: string) {
  return useQuery(
    api.queries.listRefundsByPayment,
    paymentId ? { paymentId } : 'skip'
  );
}
