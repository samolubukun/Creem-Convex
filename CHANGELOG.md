# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-16

### Added

#### Core Integration
- Complete Convex integration for CREEM payment processing
- Database schema for payments, subscriptions, products, and refunds
- TypeScript types matching CREEM API specification
- CREEM API client with full error handling
- Webhook signature verification with HMAC-SHA256
- Idempotent webhook event processing

#### Convex Functions
- **Actions**: Product management, checkout creation, subscription management, refund processing
- **Queries**: Payment retrieval, subscription queries, product listings
- **Mutations**: Database updates for payments, subscriptions, webhooks
- **HTTP Endpoints**: Webhook receiver with signature verification

#### React Integration
- `useCreemCheckout` - Create checkout sessions
- `usePaymentStatus` - Real-time payment status updates
- `useUserPayments` - List user payments with real-time updates
- `useSubscription` - Watch subscription with real-time updates
- `useUserSubscriptions` - List user subscriptions
- `useManageSubscription` - Update and cancel subscriptions
- `useProducts` - List products with real-time updates
- `useCreateProduct` - Create new products
- `useCreateRefund` - Process refunds

#### Demo Application
- Full-featured React demo app with Vite
- Product catalog with real-time updates
- Checkout flow integration
- Payment history tracking
- Subscription management interface
- Real-time status updates via Convex reactivity

#### Testing
- Unit tests for CREEM client
- Webhook verification tests
- Type definition tests
- >80% code coverage
- Jest configuration with TypeScript support

#### Documentation
- Comprehensive README with quick start guide
- Step-by-step integration guide
- Demo application guide
- API reference documentation
- Contributing guidelines
- TypeScript type documentation

### Features

#### Real-time Updates
- Automatic UI updates when payment status changes
- Live subscription status tracking
- Real-time product catalog updates
- Webhook-driven state synchronization

#### Security
- Webhook signature verification
- HMAC-SHA256 signature validation
- Timestamp-based replay attack prevention
- Environment-based API key management
- Strict TypeScript mode enabled

#### Developer Experience
- Full TypeScript support with strict mode
- React hooks with intuitive APIs
- Comprehensive error handling
- Detailed code comments and JSDoc
- Example usage in demo app
- Easy copy-paste integration

#### Payment Features
- One-time payments
- Recurring subscriptions (daily, weekly, monthly, yearly)
- Multiple currency support
- Refund processing
- Payment metadata support
- Customer information capture

#### Subscription Features
- Active subscription tracking
- Subscription cancellation
- Cancel at period end
- Trial period support
- Past due status handling
- Subscription metadata

### Technical Details

#### Database Schema
- Indexed queries for performance
- Search indexes for email lookup
- Optimized for real-time queries
- Webhook event logging
- Idempotency keys

#### Webhook Handling
- Event deduplication
- Automatic retry on failure
- Error logging
- Event type routing
- Payload validation

#### API Client
- Rate limiting support
- Automatic error handling
- Request/response logging
- Pagination support
- Type-safe responses

### Compatibility
- Convex ^1.16.0
- Node.js 20+
- TypeScript 5.0+
- React 18+
- Works with latest @creem/sdk

### Known Issues
- None at initial release

### Migration Guide
- Initial release, no migrations needed

## Future Releases

### [1.1.0] - Planned
- Invoice generation
- Customer portal integration
- Usage-based billing
- Multi-currency improvements
- Advanced analytics

### [1.2.0] - Planned
- Dispute handling
- Payment method management
- Coupon/discount support
- Tax calculation integration
- Dunning management

---

## Release Notes Format

Each release includes:
- **Added**: New features
- **Changed**: Changes to existing functionality
- **Deprecated**: Soon-to-be removed features
- **Removed**: Removed features
- **Fixed**: Bug fixes
- **Security**: Security improvements

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for upgrade instructions.
