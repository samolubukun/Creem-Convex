/**
 * Create a new product in CREEM and store in database
 */
export declare const createProduct: import("convex/server").RegisteredAction<"public", {
    description?: string | undefined;
    interval?: "day" | "week" | "month" | "year" | "one_time" | undefined;
    intervalCount?: number | undefined;
    metadata?: any;
    name: string;
    price: number;
    currency: string;
}, Promise<{
    productId: string;
    creemProductId: string;
}>>;
/**
 * Get product from CREEM API
 */
export declare const getProduct: import("convex/server").RegisteredAction<"public", {
    productId: string;
}, Promise<import("./creemTypes").CreemProduct>>;
/**
 * List all products from CREEM
 */
export declare const listProducts: import("convex/server").RegisteredAction<"public", {
    limit?: number | undefined;
    offset?: number | undefined;
}, Promise<import("./creemTypes").PaginatedResponse<import("./creemTypes").CreemProduct>>>;
/**
 * Update a product and sync with database
 */
export declare const updateProduct: import("convex/server").RegisteredAction<"public", {
    name?: string | undefined;
    description?: string | undefined;
    price?: number | undefined;
    metadata?: any;
    productId: string;
}, Promise<import("./creemTypes").CreemProduct>>;
//# sourceMappingURL=products.d.ts.map