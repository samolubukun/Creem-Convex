import { useProducts, useCreemCheckout } from '../../../src/react-hooks';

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
        successUrl: `${window.location.origin}/success`,
        cancelUrl: `${window.location.origin}/cancel`,
        customerEmail: userEmail,
        metadata: {
          source: 'demo_app',
        },
      });

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      }
    } catch (err) {
      console.error('Failed to create checkout:', err);
    }
  };

  if (products === undefined) {
    return <div className="loading">Loading products...</div>;
  }

  if (products.length === 0) {
    return (
      <div className="card">
        <h2>No Products Available</h2>
        <p>
          Products will appear here once you create them using the CREEM API.
        </p>
        <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
          💡 Use the <code>createProduct</code> action to add products to your catalog.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2>Available Products</h2>
      {error && <div className="error">Error: {error.message}</div>}
      
      <div className="product-grid">
        {products.map((product) => (
          <div key={product._id} className="product-card">
            <h3>{product.name}</h3>
            {product.description && <p>{product.description}</p>}
            
            <div className="product-price">
              {(product.price / 100).toFixed(2)} {product.currency.toUpperCase()}
              {product.interval && product.interval !== 'one_time' && (
                <span style={{ fontSize: '0.875rem', color: '#999' }}>
                  {' '}/ {product.intervalCount && product.intervalCount > 1 ? product.intervalCount : ''}{product.interval}
                </span>
              )}
            </div>

            <button
              onClick={() => handleBuyNow(product.creemProductId)}
              disabled={isLoading || !product.active}
              style={{ width: '100%', marginTop: '1rem' }}
            >
              {isLoading ? 'Processing...' : 'Buy Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
