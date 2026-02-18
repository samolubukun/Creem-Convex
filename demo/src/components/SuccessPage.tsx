import { useCheckout } from '../../../src/react-hooks';

interface SuccessPageProps {
  checkoutId: string | null;
  orderId: string | null;
  customerId: string | null;
  productId: string | null;
  subscriptionId: string | null;
  requestId: string | null;
  onBack: () => void;
}

export default function SuccessPage({
  checkoutId,
  orderId,
  customerId,
  productId,
  subscriptionId,
  onBack,
}: SuccessPageProps) {
  const checkout = useCheckout(checkoutId ?? undefined);

  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ color: '#10b981', fontSize: '2.5rem', marginBottom: '1rem' }}>
          Payment Successful!
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#999', marginBottom: '2rem' }}>
          Thank you for your purchase. Your payment has been processed successfully.
        </p>

        <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
          {checkoutId && (
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>Checkout ID:</strong> {checkoutId}
            </p>
          )}
          {orderId && (
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>Order ID:</strong> {orderId}
            </p>
          )}
          {customerId && (
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>Customer ID:</strong> {customerId}
            </p>
          )}
          {productId && (
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>Product ID:</strong> {productId}
            </p>
          )}
          {subscriptionId && (
            <p style={{ margin: '0.5rem 0', color: '#666' }}>
              <strong>Subscription ID:</strong> {subscriptionId}
            </p>
          )}
        </div>

        {checkout && (
          <div style={{ textAlign: 'left', marginBottom: '2rem', padding: '1rem', background: '#242424', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 0.5rem 0' }}>Checkout Details</h3>
            <p style={{ margin: '0.25rem 0', color: '#666' }}>
              Status: <span className="status-badge status-succeeded">{checkout.status.toUpperCase()}</span>
            </p>
            <p style={{ margin: '0.25rem 0', color: '#666' }}>
              Product: {checkout.productId}
            </p>
          </div>
        )}

        <button onClick={onBack} style={{ width: '100%' }}>
          ← Back to Products
        </button>
      </div>
    </div>
  );
}
