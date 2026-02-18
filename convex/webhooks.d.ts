/**
 * Process a webhook event
 * This handles idempotency and routes events to appropriate handlers
 */
export declare const processWebhookEvent: import("convex/server").RegisteredAction<"public", {
    eventType: string;
    payload: any;
    eventId: string;
}, Promise<{
    skipped: boolean;
    reason: string;
    success?: undefined;
} | {
    success: boolean;
    skipped?: undefined;
    reason?: undefined;
}>>;
//# sourceMappingURL=webhooks.d.ts.map