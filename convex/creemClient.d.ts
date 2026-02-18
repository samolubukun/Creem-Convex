/**
 * CREEM API client wrapper with error handling
 */
import { CreemProduct, CreemPayment, CreemCheckoutSession, CreemSubscription, CreemRefund, CreateProductRequest, CreateCheckoutRequest, CreateRefundRequest, UpdateSubscriptionRequest, PaginatedResponse, ListOptions } from './creemTypes';
export declare class CreemClient {
    private apiKey;
    private baseUrl;
    constructor(apiKey: string, baseUrl?: string);
    private request;
    createProduct(request: CreateProductRequest): Promise<CreemProduct>;
    getProduct(productId: string): Promise<CreemProduct>;
    listProducts(options?: ListOptions): Promise<PaginatedResponse<CreemProduct>>;
    updateProduct(productId: string, updates: Partial<CreateProductRequest>): Promise<CreemProduct>;
    createCheckout(request: CreateCheckoutRequest): Promise<CreemCheckoutSession>;
    getCheckout(checkoutId: string): Promise<CreemCheckoutSession>;
    getPayment(paymentId: string): Promise<CreemPayment>;
    listPayments(options?: ListOptions): Promise<PaginatedResponse<CreemPayment>>;
    getSubscription(subscriptionId: string): Promise<CreemSubscription>;
    listSubscriptions(customerId?: string, options?: ListOptions): Promise<PaginatedResponse<CreemSubscription>>;
    updateSubscription(subscriptionId: string, updates: UpdateSubscriptionRequest): Promise<CreemSubscription>;
    cancelSubscription(subscriptionId: string): Promise<CreemSubscription>;
    createRefund(request: CreateRefundRequest): Promise<CreemRefund>;
    getRefund(refundId: string): Promise<CreemRefund>;
    listRefunds(paymentId?: string, options?: ListOptions): Promise<PaginatedResponse<CreemRefund>>;
    private mapProduct;
    private mapCheckout;
    private mapPayment;
    private mapSubscription;
    private mapRefund;
}
/**
 * Helper function to create a CREEM client from environment variables
 */
export declare function createCreemClient(apiKey?: string): CreemClient;
//# sourceMappingURL=creemClient.d.ts.map