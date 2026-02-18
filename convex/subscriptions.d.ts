/**
 * Get subscription details
 */
export declare const getSubscription: import("convex/server").RegisteredAction<"public", {
    subscriptionId: string;
}, Promise<import("./creemTypes").CreemSubscription>>;
/**
 * List subscriptions for a customer
 */
export declare const listSubscriptions: import("convex/server").RegisteredAction<"public", {
    limit?: number | undefined;
    offset?: number | undefined;
    customerId?: string | undefined;
}, Promise<import("./creemTypes").PaginatedResponse<import("./creemTypes").CreemSubscription>>>;
/**
 * Update subscription settings
 */
export declare const updateSubscription: import("convex/server").RegisteredAction<"public", {
    metadata?: any;
    cancelAtPeriodEnd?: boolean | undefined;
    subscriptionId: string;
}, Promise<import("./creemTypes").CreemSubscription>>;
/**
 * Cancel a subscription
 */
export declare const cancelSubscription: import("convex/server").RegisteredAction<"public", {
    subscriptionId: string;
}, Promise<import("./creemTypes").CreemSubscription>>;
//# sourceMappingURL=subscriptions.d.ts.map