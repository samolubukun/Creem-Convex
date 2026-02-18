# Contributing to Convex CREEM

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

Be respectful, inclusive, and professional in all interactions.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. Create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (Node version, OS, etc.)
   - Code samples if applicable

### Suggesting Features

1. Check existing issues for similar suggestions
2. Create a new issue with:
   - Clear use case description
   - Proposed API/implementation
   - Examples of usage
   - Benefits for users

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes following our coding standards
4. Add tests for new functionality
5. Ensure all tests pass: `npm test`
6. Update documentation as needed
7. Commit with clear messages
8. Push to your fork
9. Create a Pull Request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/convex-creem.git
cd convex-creem

# Install dependencies
npm install

# Run tests
npm test

# Run in development
npx convex dev
```

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- Provide type definitions for all functions
- Avoid `any` - use proper types or `unknown`
- Document public APIs with JSDoc comments

```typescript
/**
 * Creates a checkout session
 * @param productId - The CREEM product ID
 * @param options - Checkout options
 * @returns Checkout session with URL
 */
export async function createCheckout(
  productId: string,
  options: CheckoutOptions
): Promise<CheckoutSession> {
  // Implementation
}
```

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Add trailing commas in objects/arrays
- Max line length: 100 characters
- Use meaningful variable names

### Testing

- Write tests for all new features
- Maintain >80% code coverage
- Test edge cases and error conditions
- Use descriptive test names

```typescript
describe('CreemClient', () => {
  describe('createProduct', () => {
    it('should create a product with valid data', async () => {
      // Test implementation
    });

    it('should throw error for invalid price', async () => {
      // Test implementation
    });
  });
});
```

### Documentation

- Update README.md for API changes
- Update INTEGRATION_GUIDE.md for setup changes
- Add JSDoc comments for public functions
- Include code examples
- Keep documentation in sync with code

## Testing Guidelines

### Unit Tests

Located in `tests/` directory:

```bash
npm test
npm run test:coverage
```

### Integration Tests

Test with actual Convex and CREEM:

```bash
npx convex dev
# Run manual integration tests
```

### Test Requirements

- All new features must have tests
- Tests must pass before merging
- Coverage must be >80%
- No console errors in tests

## Commit Messages

Use conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

Examples:
```
feat(webhooks): add signature verification with timestamp

Add support for timestamp-based webhook signature verification
to prevent replay attacks.

Closes #123
```

```
fix(client): handle network timeout errors

Previously, network timeouts would crash the app. Now they're
caught and returned as proper errors.
```

## Pull Request Process

1. **Create PR** with clear title and description
2. **Link issues** that the PR addresses
3. **Wait for review** from maintainers
4. **Address feedback** promptly
5. **Update PR** as requested
6. **Squash commits** if requested
7. **Merge** when approved

### PR Checklist

- [ ] Tests added/updated
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] Code follows style guide
- [ ] Commits are clean
- [ ] No merge conflicts
- [ ] PR description is clear

## Release Process

Maintainers handle releases:

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag
4. Push to npm
5. Create GitHub release

## Project Structure

```
convex-creem/
├── convex/              # Convex backend functions
│   ├── schema.ts       # Database schema
│   ├── types.ts        # TypeScript types
│   ├── products.ts     # Product actions
│   ├── checkouts.ts    # Checkout actions
│   ├── subscriptions.ts # Subscription actions
│   ├── queries.ts      # Database queries
│   ├── mutations.ts    # Database mutations
│   └── webhooks.ts     # Webhook handlers
├── src/                # NPM package source
│   ├── index.ts        # Main exports
│   └── react-hooks.tsx # React hooks
├── demo/               # Demo application
│   └── src/
├── tests/              # Unit tests
├── docs/               # Additional documentation
└── README.md           # Main documentation
```

## Questions?

- Open an issue for questions
- Join our Discord community
- Email: support@example.com

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Recognized in README

Thank you for contributing! 🎉
