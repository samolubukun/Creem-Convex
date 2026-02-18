/**
 * Mock for convex/_generated/api
 * Provides a proxy-based mock that returns empty objects for any api path
 */

const createNestedProxy = (): any => {
  return new Proxy({}, {
    get: (_target: any, _prop: string) => {
      return new Proxy({}, {
        get: (_t: any, _p: string) => ({})
      });
    }
  });
};

export const api = createNestedProxy();
export const internal = createNestedProxy();
export const components = {};
