interface CancelPageProps {
  onBack: () => void;
}

export default function CancelPage({ onBack }: CancelPageProps) {
  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ color: '#f59e0b', fontSize: '2.5rem', marginBottom: '1rem' }}>
          Payment Canceled
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#999', marginBottom: '2rem' }}>
          Your checkout was canceled. No payment has been processed.
        </p>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          You can return to the product catalog to try again or browse other products.
        </p>

        <button onClick={onBack} style={{ width: '100%' }}>
          ← Back to Products
        </button>
      </div>
    </div>
  );
}
