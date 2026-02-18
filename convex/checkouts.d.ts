/**
 * Create a checkout session
 */
export declare const createCheckout: import("convex/server").RegisteredAction<"public", {
    metadata?: any;
    userId?: string | undefined;
    customerEmail?: string | undefined;
    expiresInMinutes?: number | undefined;
    productId: string;
    successUrl: string;
    cancelUrl: string;
}, Promise<{
    checkoutId: string;
    checkoutUrl: string | undefined;
}>>;
/**
 * Get checkout session details
 */
export declare const getCheckout: import("convex/server").RegisteredAction<"public", {
    checkoutId: string;
}, Promise<import("./creemTypes").CreemCheckoutSession>>;
/**
 * Get payment details
 */
export declare const getPayment: import("convex/server").RegisteredAction<"public", {
    paymentId: string;
}, Promise<import("./creemTypes").CreemPayment>>;
/**
 * List payments
 */
export declare const listPayments: import("convex/server").RegisteredAction<"public", {
    limit?: number | undefined;
    offset?: number | undefined;
}, Promise<import("./creemTypes").PaginatedResponse<import("./creemTypes").CreemPayment>>>;
/**
 * Create a refund
 */
export declare const createRefund: import("convex/server").RegisteredAction<"public", {
    metadata?: any;
    amount?: number | undefined;
    reason?: string | undefined;
    paymentId: string;
}, Promise<import("./creemTypes").CreemRefund>>;
/**
 * Get refund details
 */
export declare const getRefund: import("convex/server").RegisteredAction<"public", {
    refundId: string;
}, Promise<import("./creemTypes").CreemRefund>>;
//# sourceMappingURL=checkouts.d.ts.map