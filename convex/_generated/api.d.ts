/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as checkouts from "../checkouts.js";
import type * as clearData from "../clearData.js";
import type * as creemClient from "../creemClient.js";
import type * as creemTypes from "../creemTypes.js";
import type * as http from "../http.js";
import type * as mutations from "../mutations.js";
import type * as products from "../products.js";
import type * as queries from "../queries.js";
import type * as subscriptions from "../subscriptions.js";
import type * as syncProducts from "../syncProducts.js";
import type * as webhookUtils from "../webhookUtils.js";
import type * as webhookVerify from "../webhookVerify.js";
import type * as webhooks from "../webhooks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  checkouts: typeof checkouts;
  clearData: typeof clearData;
  creemClient: typeof creemClient;
  creemTypes: typeof creemTypes;
  http: typeof http;
  mutations: typeof mutations;
  products: typeof products;
  queries: typeof queries;
  subscriptions: typeof subscriptions;
  syncProducts: typeof syncProducts;
  webhookUtils: typeof webhookUtils;
  webhookVerify: typeof webhookVerify;
  webhooks: typeof webhooks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
