/**
 * Jest setup file
 */

// Add custom matchers if needed
expect.extend({
  toBeValidTimestamp(received: number) {
    const pass = typeof received === 'number' && received > 0 && received <= Date.now() + 1000;
    return {
      pass,
      message: () =>
        pass
          ? `expected ${received} not to be a valid timestamp`
          : `expected ${received} to be a valid timestamp`,
    };
  },
});

// Mock environment variables
process.env.CREEM_API_KEY = 'test_api_key';
process.env.CREEM_WEBHOOK_SECRET = 'test_webhook_secret';

// Suppress console errors in tests unless explicitly needed
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
};
