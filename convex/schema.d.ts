/**
 * Database schema for CREEM payment integration
 *
 * This schema stores payment and subscription state with real-time reactivity
 */
declare const _default: import("convex/server").SchemaDefinition<{
    products: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        creemProductId: import("convex/values").VString<string, "required">;
        name: import("convex/values").VString<string, "required">;
        description: import("convex/values").VString<string | undefined, "optional">;
        price: import("convex/values").VFloat64<number, "required">;
        currency: import("convex/values").VString<string, "required">;
        interval: import("convex/values").VUnion<"day" | "week" | "month" | "year" | "one_time" | undefined, [import("convex/values").VLiteral<"day", "required">, import("convex/values").VLiteral<"week", "required">, import("convex/values").VLiteral<"month", "required">, import("convex/values").VLiteral<"year", "required">, import("convex/values").VLiteral<"one_time", "required">], "optional", never>;
        intervalCount: import("convex/values").VFloat64<number | undefined, "optional">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        active: import("convex/values").VBoolean<boolean, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "active" | "creemProductId" | "name" | "description" | "price" | "currency" | "interval" | "intervalCount" | "metadata" | "createdAt" | "updatedAt" | `metadata.${string}`>, {
        by_creem_id: ["creemProductId", "_creationTime"];
        by_active: ["active", "_creationTime"];
    }, {}, {}>;
    payments: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        creemPaymentId: import("convex/values").VString<string, "required">;
        creemCheckoutId: import("convex/values").VString<string | undefined, "optional">;
        userId: import("convex/values").VString<string | undefined, "optional">;
        email: import("convex/values").VString<string | undefined, "optional">;
        productId: import("convex/values").VString<string, "required">;
        amount: import("convex/values").VFloat64<number, "required">;
        currency: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"pending" | "processing" | "succeeded" | "failed" | "canceled" | "refunded", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"processing", "required">, import("convex/values").VLiteral<"succeeded", "required">, import("convex/values").VLiteral<"failed", "required">, import("convex/values").VLiteral<"canceled", "required">, import("convex/values").VLiteral<"refunded", "required">], "required", never>;
        paymentMethod: import("convex/values").VString<string | undefined, "optional">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        customerInfo: import("convex/values").VObject<{
            name?: string | undefined;
            email?: string | undefined;
            phone?: string | undefined;
        } | undefined, {
            name: import("convex/values").VString<string | undefined, "optional">;
            email: import("convex/values").VString<string | undefined, "optional">;
            phone: import("convex/values").VString<string | undefined, "optional">;
        }, "optional", "name" | "email" | "phone">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
        completedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "currency" | "metadata" | "createdAt" | "updatedAt" | `metadata.${string}` | "creemPaymentId" | "creemCheckoutId" | "userId" | "email" | "productId" | "amount" | "status" | "paymentMethod" | "customerInfo" | "completedAt" | "customerInfo.name" | "customerInfo.email" | "customerInfo.phone">, {
        by_creem_payment_id: ["creemPaymentId", "_creationTime"];
        by_creem_checkout_id: ["creemCheckoutId", "_creationTime"];
        by_user: ["userId", "_creationTime"];
        by_email: ["email", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {
        search_email: {
            searchField: "email";
            filterFields: "status";
        };
    }, {}>;
    subscriptions: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        creemSubscriptionId: import("convex/values").VString<string, "required">;
        userId: import("convex/values").VString<string | undefined, "optional">;
        email: import("convex/values").VString<string | undefined, "optional">;
        productId: import("convex/values").VString<string, "required">;
        paymentId: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"canceled" | "active" | "past_due" | "paused" | "trialing", [import("convex/values").VLiteral<"active", "required">, import("convex/values").VLiteral<"past_due", "required">, import("convex/values").VLiteral<"canceled", "required">, import("convex/values").VLiteral<"paused", "required">, import("convex/values").VLiteral<"trialing", "required">], "required", never>;
        currentPeriodStart: import("convex/values").VFloat64<number, "required">;
        currentPeriodEnd: import("convex/values").VFloat64<number, "required">;
        canceledAt: import("convex/values").VFloat64<number | undefined, "optional">;
        cancelAtPeriodEnd: import("convex/values").VBoolean<boolean, "required">;
        trialStart: import("convex/values").VFloat64<number | undefined, "optional">;
        trialEnd: import("convex/values").VFloat64<number | undefined, "optional">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "metadata" | "createdAt" | "updatedAt" | `metadata.${string}` | "userId" | "email" | "productId" | "status" | "creemSubscriptionId" | "paymentId" | "currentPeriodStart" | "currentPeriodEnd" | "canceledAt" | "cancelAtPeriodEnd" | "trialStart" | "trialEnd">, {
        by_creem_subscription_id: ["creemSubscriptionId", "_creationTime"];
        by_user: ["userId", "_creationTime"];
        by_email: ["email", "_creationTime"];
        by_status: ["status", "_creationTime"];
        by_product: ["productId", "_creationTime"];
    }, {}, {}>;
    webhookEvents: import("convex/server").TableDefinition<import("convex/values").VObject<{
        error?: string | undefined;
        processedAt?: number | undefined;
        createdAt: number;
        creemEventId: string;
        eventType: string;
        processed: boolean;
        payload: any;
    }, {
        creemEventId: import("convex/values").VString<string, "required">;
        eventType: import("convex/values").VString<string, "required">;
        processed: import("convex/values").VBoolean<boolean, "required">;
        payload: import("convex/values").VAny<any, "required", string>;
        error: import("convex/values").VString<string | undefined, "optional">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        processedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "createdAt" | "creemEventId" | "eventType" | "processed" | "payload" | "error" | "processedAt" | `payload.${string}`>, {
        by_creem_event_id: ["creemEventId", "_creationTime"];
        by_processed: ["processed", "_creationTime"];
        by_event_type: ["eventType", "_creationTime"];
    }, {}, {}>;
    checkoutSessions: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        creemCheckoutId: import("convex/values").VString<string, "required">;
        userId: import("convex/values").VString<string | undefined, "optional">;
        productId: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"pending" | "canceled" | "completed" | "expired", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"completed", "required">, import("convex/values").VLiteral<"expired", "required">, import("convex/values").VLiteral<"canceled", "required">], "required", never>;
        successUrl: import("convex/values").VString<string, "required">;
        cancelUrl: import("convex/values").VString<string, "required">;
        checkoutUrl: import("convex/values").VString<string | undefined, "optional">;
        metadata: import("convex/values").VAny<any, "optional", string>;
        expiresAt: import("convex/values").VFloat64<number, "required">;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "metadata" | "createdAt" | "updatedAt" | `metadata.${string}` | "creemCheckoutId" | "userId" | "productId" | "status" | "successUrl" | "cancelUrl" | "checkoutUrl" | "expiresAt">, {
        by_creem_checkout_id: ["creemCheckoutId", "_creationTime"];
        by_user: ["userId", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {}, {}>;
    refunds: import("convex/server").TableDefinition<import("convex/values").VObject<{
        metadata?: any;
        reason?: string | undefined;
        currency: string;
        createdAt: number;
        updatedAt: number;
        amount: number;
        status: "pending" | "succeeded" | "failed" | "canceled";
        paymentId: string;
        creemRefundId: string;
    }, {
        creemRefundId: import("convex/values").VString<string, "required">;
        paymentId: import("convex/values").VString<string, "required">;
        amount: import("convex/values").VFloat64<number, "required">;
        currency: import("convex/values").VString<string, "required">;
        reason: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"pending" | "succeeded" | "failed" | "canceled", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"succeeded", "required">, import("convex/values").VLiteral<"failed", "required">, import("convex/values").VLiteral<"canceled", "required">], "required", never>;
        metadata: import("convex/values").VAny<any, "optional", string>;
        createdAt: import("convex/values").VFloat64<number, "required">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "currency" | "metadata" | "createdAt" | "updatedAt" | `metadata.${string}` | "amount" | "status" | "paymentId" | "creemRefundId" | "reason">, {
        by_creem_refund_id: ["creemRefundId", "_creationTime"];
        by_payment: ["paymentId", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {}, {}>;
}, true>;
export default _default;
//# sourceMappingURL=schema.d.ts.map