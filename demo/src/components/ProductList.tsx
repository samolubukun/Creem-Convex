import { useProducts, useCreemCheckout } from 'convex-creem';

interface ProductListProps {
  userEmail: string;
}

export default function ProductList({ userEmail }: ProductListProps) {
  const products = useProducts(true);
  const { createCheckout, isLoading, error } = useCreemCheckout();

  const handleBuyNow = async (productId: string) => {
    try {
      const checkoutUrl = await createCheckout({
        productId,
        successUrl: `${window.location.origin}/?status=success`,
        cancelUrl: `${window.location.origin}/?status=canceled`,
        customerEmail: userEmail,
        metadata: { source: 'demo_app' },
      });
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      }
    } catch (err) {
      console.error('Failed to create checkout:', err);
    }
  };

  if (products === undefined) {
    return (
      <div>
        <div className="section-header">
          <h2>Products</h2>
          <p>Available items for purchase</p>
        </div>
        <div className="product-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="product-card">
              <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '90%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 20 }} />
              <div className="skeleton" style={{ height: 36, width: '50%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 40, width: '100%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div>
        <div className="section-header">
          <h2>Products</h2>
          <p>Available items for purchase</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">◈</div>
          <h3>No Products Yet</h3>
          <p>
            Products will appear here once created via the CREEM API.
            Use the <code>createProduct</code> action to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2>Products</h2>
        <p>{products.length} item{products.length !== 1 ? 's' : ''} available</p>
      </div>

      {error && (
        <div className="error-banner">
          <span>Error: {error.message}</span>
        </div>
      )}

      <div className="product-grid">
        {products.map((product) => (
          <div key={product._id} className="product-card">
            <div className="product-card-header">
              <span className="product-name">{product.name}</span>
              <span className="product-type-badge">
                {product.interval && product.interval !== 'one_time'
                  ? 'Recurring'
                  : 'One-time'}
              </span>
            </div>

            {product.description && (
              <p className="product-description">{product.description}</p>
            )}

            <div className="product-price-row">
              <span className="product-price">
                {(product.price / 100).toFixed(2)}
              </span>
              <span className="product-currency">{product.currency}</span>
              {product.interval && product.interval !== 'one_time' && (
                <span className="product-interval">
                  / {product.intervalCount && product.intervalCount > 1
                    ? `${product.intervalCount} `
                    : ''}
                  {product.interval}
                </span>
              )}
            </div>

            <button
              className="btn btn-primary btn-full"
              onClick={() => handleBuyNow(product.creemProductId)}
              disabled={isLoading || !product.active}
            >
              {isLoading ? 'Processing...' : 'Purchase'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
