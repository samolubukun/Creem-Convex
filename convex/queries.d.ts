/**
 * Convex queries for CREEM integration
 */
export declare const getProductById: import("convex/server").RegisteredQuery<"public", {
    productId: import("convex/values").GenericId<"products">;
}, Promise<{
    _id: import("convex/values").GenericId<"products">;
    _creationTime: number;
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
} | null>>;
export declare const getProductByCreemId: import("convex/server").RegisteredQuery<"public", {
    creemProductId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"products">;
    _creationTime: number;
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
} | null>>;
export declare const listAllProducts: import("convex/server").RegisteredQuery<"public", {
    activeOnly?: boolean | undefined;
}, Promise<{
    _id: import("convex/values").GenericId<"products">;
    _creationTime: number;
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
}[]>>;
export declare const getPaymentById: import("convex/server").RegisteredQuery<"public", {
    paymentId: import("convex/values").GenericId<"payments">;
}, Promise<{
    _id: import("convex/values").GenericId<"payments">;
    _creationTime: number;
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
    } | undefined;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
} | null>>;
export declare const getPaymentByCreemId: import("convex/server").RegisteredQuery<"public", {
    creemPaymentId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"payments">;
    _creationTime: number;
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
    } | undefined;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
} | null>>;
export declare const listPaymentsByUser: import("convex/server").RegisteredQuery<"public", {
    status?: string | undefined;
    userId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"payments">;
    _creationTime: number;
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
    } | undefined;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}[]>>;
export declare const listPaymentsByEmail: import("convex/server").RegisteredQuery<"public", {
    status?: string | undefined;
    email: string;
}, Promise<{
    _id: import("convex/values").GenericId<"payments">;
    _creationTime: number;
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
    } | undefined;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}[]>>;
export declare const listPaymentsByStatus: import("convex/server").RegisteredQuery<"public", {
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}, Promise<{
    _id: import("convex/values").GenericId<"payments">;
    _creationTime: number;
    metadata?: any;
    creemCheckoutId?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    paymentMethod?: string | undefined;
    customerInfo?: {
        name?: string | undefined;
        email?: string | undefined;
        phone?: string | undefined;
    } | undefined;
    completedAt?: number | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    creemPaymentId: string;
    productId: string;
    amount: number;
    status: "pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded";
}[]>>;
export declare const getSubscriptionById: import("convex/server").RegisteredQuery<"public", {
    subscriptionId: import("convex/values").GenericId<"subscriptions">;
}, Promise<{
    _id: import("convex/values").GenericId<"subscriptions">;
    _creationTime: number;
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
} | null>>;
export declare const getSubscriptionByCreemId: import("convex/server").RegisteredQuery<"public", {
    creemSubscriptionId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"subscriptions">;
    _creationTime: number;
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
} | null>>;
export declare const listSubscriptionsByUser: import("convex/server").RegisteredQuery<"public", {
    status?: string | undefined;
    userId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"subscriptions">;
    _creationTime: number;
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
}[]>>;
export declare const listSubscriptionsByEmail: import("convex/server").RegisteredQuery<"public", {
    status?: string | undefined;
    email: string;
}, Promise<{
    _id: import("convex/values").GenericId<"subscriptions">;
    _creationTime: number;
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
}[]>>;
export declare const listSubscriptionsByProduct: import("convex/server").RegisteredQuery<"public", {
    productId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"subscriptions">;
    _creationTime: number;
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
}[]>>;
export declare const getCheckoutById: import("convex/server").RegisteredQuery<"public", {
    checkoutId: import("convex/values").GenericId<"checkoutSessions">;
}, Promise<{
    _id: import("convex/values").GenericId<"checkoutSessions">;
    _creationTime: number;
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
} | null>>;
export declare const getCheckoutByCreemId: import("convex/server").RegisteredQuery<"public", {
    creemCheckoutId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"checkoutSessions">;
    _creationTime: number;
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
} | null>>;
export declare const listCheckoutsByUser: import("convex/server").RegisteredQuery<"public", {
    userId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"checkoutSessions">;
    _creationTime: number;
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
}[]>>;
export declare const getRefundById: import("convex/server").RegisteredQuery<"public", {
    refundId: import("convex/values").GenericId<"refunds">;
}, Promise<{
    _id: import("convex/values").GenericId<"refunds">;
    _creationTime: number;
    metadata?: any;
    reason?: string | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    amount: number;
    status: "pending" | "succeeded" | "failed" | "canceled";
    paymentId: string;
    creemRefundId: string;
} | null>>;
export declare const listRefundsByPayment: import("convex/server").RegisteredQuery<"public", {
    paymentId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"refunds">;
    _creationTime: number;
    metadata?: any;
    reason?: string | undefined;
    currency: string;
    createdAt: number;
    updatedAt: number;
    amount: number;
    status: "pending" | "succeeded" | "failed" | "canceled";
    paymentId: string;
    creemRefundId: string;
}[]>>;
export declare const getWebhookEvent: import("convex/server").RegisteredQuery<"public", {
    eventId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"webhookEvents">;
    _creationTime: number;
    error?: string | undefined;
    processedAt?: number | undefined;
    createdAt: number;
    creemEventId: string;
    eventType: string;
    processed: boolean;
    payload: any;
} | null>>;
export declare const listUnprocessedWebhookEvents: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"webhookEvents">;
    _creationTime: number;
    error?: string | undefined;
    processedAt?: number | undefined;
    createdAt: number;
    creemEventId: string;
    eventType: string;
    processed: boolean;
    payload: any;
}[]>>;
export declare const listWebhookEventsByType: import("convex/server").RegisteredQuery<"public", {
    eventType: string;
}, Promise<{
    _id: import("convex/values").GenericId<"webhookEvents">;
    _creationTime: number;
    error?: string | undefined;
    processedAt?: number | undefined;
    createdAt: number;
    creemEventId: string;
    eventType: string;
    processed: boolean;
    payload: any;
}[]>>;
//# sourceMappingURL=queries.d.ts.map