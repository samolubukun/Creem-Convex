/**
 * Convex mutations for CREEM integration
 */
export declare const storeProduct: import("convex/server").RegisteredMutation<"public", {
    description?: string | undefined;
    interval?: "day" | "week" | "month" | "year" | "one_time" | undefined;
    intervalCount?: number | undefined;
    metadata?: any;
    active: boolean;
    creemProductId: string;
    name: string;
    price: number;
    currency: string;
    createdAt: number;
    updatedAt: number;
}, Promise<import("convex/values").GenericId<"products">>>;
/**
 * Upsert a product by its CREEM ID (insert or update)
 */
export declare const upsertProductByCreemId: import("convex/server").RegisteredMutation<"public", {
    description?: string | undefined;
    interval?: "day" | "week" | "month" | "year" | "one_time" | undefined;
    intervalCount?: number | undefined;
    metadata?: any;
    active: boolean;
    creemProductId: string;
    name: string;
    price: number;
    currency: string;
    createdAt: number;
    updatedAt: number;
}, Promise<import("convex/values").GenericId<"products">>>;
export declare const updateProduct: import("convex/server").RegisteredMutation<"public", {
    description?: string | undefined;
    interval?: "day" | "week" | "month" | "year" | "one_time" | undefined;
    intervalCount?: number | undefined;
    metadata?: any;
    active: boolean;
    creemProductId: string;
    name: string;
    price: number;
    currency: string;
    updatedAt: number;
}, Promise<import("convex/values").GenericId<"products">>>;
export declare const storeCheckout: import("convex/server").RegisteredMutation<"public", {
    metadata?: any;
    userId?: string | undefined;
    checkoutUrl?: string | undefined;
    createdAt: number;
    updatedAt: number;
    creemCheckoutId: string;
    productId: string;
    status: "pending" | "canceled" | "completed" | "expired";
    successUrl: string;
    cancelUrl: string;
    expiresAt: number;
}, Promise<import("convex/values").GenericId<"checkoutSessions">>>;
export declare const updateCheckoutStatus: import("convex/server").RegisteredMutation<"public", {
    updatedAt: number;
    creemCheckoutId: string;
    status: "pending" | "canceled" | "completed" | "expired";
}, Promise<void>>;
export declare const upsertPayment: import("convex/server").RegisteredMutation<"public", {
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: any;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}, Promise<import("convex/values").GenericId<"payments">>>;
export declare const updatePaymentStatusByCreemId: import("convex/server").RegisteredMutation<"public", {
    updatedAt: number;
    creemPaymentId: string;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}, Promise<void>>;
export declare const upsertSubscription: import("convex/server").RegisteredMutation<"public", {
    metadata?: any;
    userId?: string | undefined;
    email?: string | undefined;
    paymentId?: string | undefined;
    canceledAt?: number | undefined;
    trialStart?: number | undefined;
    trialEnd?: number | undefined;
    createdAt: number;
    updatedAt: number;
    productId: string;
    status: "canceled" | "active" | "past_due" | "paused" | "trialing";
    creemSubscriptionId: string;
    currentPeriodStart: number;
    currentPeriodEnd: number;
    cancelAtPeriodEnd: boolean;
}, Promise<import("convex/values").GenericId<"subscriptions">>>;
export declare const updateSubscription: import("convex/server").RegisteredMutation<"public", {
    metadata?: any;
    canceledAt?: number | undefined;
    updatedAt: number;
    status: "canceled" | "active" | "past_due" | "paused" | "trialing";
    creemSubscriptionId: string;
    currentPeriodStart: number;
    currentPeriodEnd: number;
    cancelAtPeriodEnd: boolean;
}, Promise<void>>;
export declare const storeRefund: import("convex/server").RegisteredMutation<"public", {
    metadata?: any;
    reason?: string | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    amount: number;
    status: "pending" | "succeeded" | "failed" | "canceled";
    paymentId: string;
    creemRefundId: string;
}, Promise<import("convex/values").GenericId<"refunds">>>;
export declare const logWebhookEvent: import("convex/server").RegisteredMutation<"public", {
    createdAt: number;
    creemEventId: string;
    eventType: string;
    processed: boolean;
    payload: any;
}, Promise<import("convex/values").GenericId<"webhookEvents">>>;
export declare const markWebhookProcessed: import("convex/server").RegisteredMutation<"public", {
    creemEventId: string;
    processedAt: number;
}, Promise<void>>;
export declare const markWebhookError: import("convex/server").RegisteredMutation<"public", {
    creemEventId: string;
    error: string;
}, Promise<void>>;
//# sourceMappingURL=mutations.d.ts.map