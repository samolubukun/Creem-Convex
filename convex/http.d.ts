/**
 * HTTP endpoint for handling CREEM webhooks
 *
 * Convex httpActions do NOT have access to process.env.
 * Environment variables are accessed via the Convex action context
 * by delegating to a Node.js action for verification.
 */
declare const http: import("convex/server").HttpRouter;
export default http;
//# sourceMappingURL=http.d.ts.map