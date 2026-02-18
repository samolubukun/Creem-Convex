/**
 * Mock for convex/values
 * Provides mock validator functions for testing
 */

const createValidator = (..._args: any[]) => ({ _isValidator: true });

const v: any = new Proxy({}, {
  get: (_target: any, prop: string) => {
    if (prop === 'id') return (tableName: string) => ({ _isValidator: true, table: tableName });
    if (prop === 'literal') return (value: any) => ({ _isValidator: true, value });
    if (prop === 'union') return (...validators: any[]) => ({ _isValidator: true, validators });
    if (prop === 'optional') return (validator: any) => ({ _isValidator: true, optional: true, validator });
    if (prop === 'object') return (schema: any) => ({ _isValidator: true, schema });
    if (prop === 'array') return (validator: any) => ({ _isValidator: true, items: validator });
    return createValidator;
  }
});

export { v };
