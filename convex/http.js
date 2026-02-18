"use strict";
/**
 * HTTP endpoint for handling CREEM webhooks
 *
 * Convex httpActions do NOT have access to process.env.
 * Environment variables are accessed via the Convex action context
 * by delegating to a Node.js action for verification.
 */
Object.defineProperty(exports, "__esModule", { value: true });
const server_1 = require("convex/server");
const server_2 = require("./_generated/server");
const api_1 = require("./_generated/api");
const http = (0, server_1.httpRouter)();
/**
 * Main webhook handler endpoint
 * Exposed at: https://your-deployment.convex.site/creem-webhook
 */
http.route({
    path: '/creem-webhook',
    method: 'POST',
    handler: (0, server_2.httpAction)(async (ctx, request) => {
        try {
            // Get raw body and signature
            const body = await request.text();
            const signature = request.headers.get('creem-signature') ||
                request.headers.get('X-Creem-Signature');
            if (!signature) {
                console.error('Missing webhook signature');
                return new Response(JSON.stringify({ error: 'Missing signature' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            }
            // Verify signature using a Node.js action (which CAN access process.env)
            const verification = await ctx.runAction(api_1.api.webhookVerify.verifySignature, {
                payload: body,
                signature,
            });
            if (!verification.verified || !verification.event) {
                console.error('Webhook verification failed:', verification.error);
                return new Response(JSON.stringify({ error: 'Invalid signature' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
            }
            const event = verification.event;
            // Process webhook event
            await ctx.runAction(api_1.api.webhooks.processWebhookEvent, {
                eventId: event.id,
                eventType: event.eventType,
                payload: event,
            });
            // Return success
            return new Response(JSON.stringify({ received: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        catch (error) {
            console.error('Webhook processing error:', error);
            return new Response(JSON.stringify({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error'
            }), { status: 500, headers: { 'Content-Type': 'application/json' } });
        }
    }),
});
/**
 * Health check endpoint
 */
http.route({
    path: '/creem-webhook/health',
    method: 'GET',
    handler: (0, server_2.httpAction)(async () => {
        return new Response(JSON.stringify({ status: 'healthy', timestamp: Date.now() }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }),
});
exports.default = http;
