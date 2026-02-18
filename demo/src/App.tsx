import { useState } from 'react';
import ProductList from './components/ProductList';
import PaymentList from './components/PaymentList';
import SubscriptionList from './components/SubscriptionList';

type Tab = 'products' | 'payments' | 'subscriptions';

const NAV_ITEMS: { key: Tab; label: string; icon: string }[] = [
  { key: 'products', label: 'Products', icon: '◈' },
  { key: 'payments', label: 'Payments', icon: '↗' },
  { key: 'subscriptions', label: 'Subscriptions', icon: '↻' },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('products');
  const [userEmail, setUserEmail] = useState('demo@example.com');

  return (
    <div className="app-layout">
      {/* Header */}
      <header className="app-header">
        <div className="header-top">
          <div className="header-brand">
            <div className="brand-icon">C</div>
            <div className="brand-text">
              <h1>Convex <span>× CREEM</span></h1>
              <p>Real-time payment integration</p>
            </div>
          </div>
          <div className="header-badge">
            <span className="dot" />
            Live — Convex Reactive
          </div>
        </div>
        <div className="email-bar">
          <label htmlFor="email">Customer Email</label>
          <input
            id="email"
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="your@email.com"
          />
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav-tabs">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`nav-tab ${activeTab === item.key ? 'active' : ''}`}
            onClick={() => setActiveTab(item.key)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="content-area" key={activeTab}>
        {activeTab === 'products' && <ProductList userEmail={userEmail} />}
        {activeTab === 'payments' && <PaymentList userEmail={userEmail} />}
        {activeTab === 'subscriptions' && <SubscriptionList userEmail={userEmail} />}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-links">
          <a href="https://docs.convex.dev" target="_blank" rel="noopener noreferrer">
            Convex Docs
          </a>
          <a href="https://docs.creem.io" target="_blank" rel="noopener noreferrer">
            CREEM Docs
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
        <p className="footer-credit">
          Built with Convex real-time backend + CREEM payments
        </p>
      </footer>
    </div>
  );
}

export default App;
