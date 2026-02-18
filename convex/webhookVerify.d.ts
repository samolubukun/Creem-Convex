export declare const verifySignature: import("convex/server").RegisteredAction<"public", {
    payload: string;
    signature: string;
}, Promise<{
    verified: boolean;
    error: string;
    event?: undefined;
} | {
    verified: boolean;
    event: any;
    error?: undefined;
}>>;
//# sourceMappingURL=webhookVerify.d.ts.map