import { useState, useEffect, useMemo } from 'react';
import ProductList from './components/ProductList';
import PaymentList from './components/PaymentList';
import SubscriptionList from './components/SubscriptionList';
import SuccessPage from './components/SuccessPage';
import CancelPage from './components/CancelPage';

type Page = 'main' | 'success' | 'cancel';

function usePageRoute(): {
  page: Page;
  params: URLSearchParams;
  navigateTo: (page: Page) => void;
} {
  const [page, setPage] = useState<Page>(() => {
    const path = window.location.pathname;
    if (path === '/success') return 'success';
    if (path === '/cancel') return 'cancel';
    return 'main';
  });

  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === '/success') setPage('success');
      else if (path === '/cancel') setPage('cancel');
      else setPage('main');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target: Page) => {
    const url = target === 'main' ? '/' : `/${target}`;
    window.history.pushState({}, '', url);
    setPage(target);
  };

  return { page, params, navigateTo };
}

function App() {
  const { page, params, navigateTo } = usePageRoute();
  const [activeTab, setActiveTab] = useState<'products' | 'payments' | 'subscriptions'>('products');
  const [userEmail, setUserEmail] = useState('demo@example.com');

  // Show success page after checkout redirect
  if (page === 'success') {
    return (
      <SuccessPage
        checkoutId={params.get('checkout_id')}
        orderId={params.get('order_id')}
        customerId={params.get('customer_id')}
        productId={params.get('product_id')}
        subscriptionId={params.get('subscription_id')}
        requestId={params.get('request_id')}
        onBack={() => navigateTo('main')}
      />
    );
  }

  // Show cancel page after checkout cancellation
  if (page === 'cancel') {
    return <CancelPage onBack={() => navigateTo('main')} />;
  }

  return (
    <div className="container">
      <header>
        <h1>Convex CREEM Demo</h1>
        <p>A complete payment integration with real-time updates</p>
        
        <div className="card">
          <label htmlFor="email">Your Email: </label>
          <input
            id="email"
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="your@email.com"
            style={{
              padding: '0.5rem',
              borderRadius: '4px',
              border: '1px solid #333',
              background: '#1a1a1a',
              color: 'white',
              marginLeft: '0.5rem',
            }}
          />
        </div>
      </header>

      <nav style={{ margin: '2rem 0' }}>
        <button
          onClick={() => setActiveTab('products')}
          style={{
            marginRight: '1rem',
            backgroundColor: activeTab === 'products' ? '#646cff' : undefined,
          }}
        >
          Products
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          style={{
            marginRight: '1rem',
            backgroundColor: activeTab === 'payments' ? '#646cff' : undefined,
          }}
        >
          My Payments
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          style={{
            backgroundColor: activeTab === 'subscriptions' ? '#646cff' : undefined,
          }}
        >
          My Subscriptions
        </button>
      </nav>

      <main>
        {activeTab === 'products' && <ProductList userEmail={userEmail} />}
        {activeTab === 'payments' && <PaymentList userEmail={userEmail} />}
        {activeTab === 'subscriptions' && <SubscriptionList userEmail={userEmail} />}
      </main>

      <footer style={{ marginTop: '4rem', textAlign: 'center', color: '#666' }}>
        <p>Built with Convex + CREEM</p>
        <p>
          <a href="https://docs.convex.dev" target="_blank" rel="noopener noreferrer">
            Convex Docs
          </a>
          {' | '}
          <a href="https://docs.creem.io" target="_blank" rel="noopener noreferrer">
            CREEM Docs
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
