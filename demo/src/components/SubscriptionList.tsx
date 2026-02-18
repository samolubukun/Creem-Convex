import { useSubscriptionsByEmail, useManageSubscription } from 'convex-creem';

interface SubscriptionListProps {
  userEmail: string;
}

function StatusBadge({ status }: { status: string }) {
  const statusClass = (() => {
    switch (status) {
      case 'active': return 'status-active';
      case 'trialing': return 'status-trialing';
      case 'past_due': return 'status-pending';
      case 'canceled': return 'status-canceled';
      case 'paused': return 'status-paused';
      default: return '';
    }
  })();

  return (
    <span className={`status-badge ${statusClass}`}>
      <span className="status-dot" />
      {status.replace('_', ' ')}
    </span>
  );
}

function PeriodProgress({ start, end }: { start: number; end: number }) {
  const now = Date.now();
  const total = end - start;
  const elapsed = now - start;
  const percent = Math.max(0, Math.min(100, (elapsed / total) * 100));

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

  return (
    <div className="period-bar">
      <div className="period-dates">
        <span>{formatDate(start)}</span>
        <span>{formatDate(end)}</span>
      </div>
      <div className="period-track">
        <div className="period-progress" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function SubscriptionList({ userEmail }: SubscriptionListProps) {
  const subscriptions = useSubscriptionsByEmail(userEmail);
  const { cancelSubscription, isLoading, error } = useManageSubscription();

  const handleCancel = async (subscriptionId: string) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) {
      return;
    }
    try {
      await cancelSubscription(subscriptionId);
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
    }
  };

  if (subscriptions === undefined) {
    return (
      <div>
        <div className="section-header">
          <h2>Subscriptions</h2>
          <p>Manage your active plans</p>
        </div>
        <div className="list-stack">
          {[1, 2].map((i) => (
            <div key={i} className="list-item">
              <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 4, width: '100%', marginTop: 16 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div>
        <div className="section-header">
          <h2>Subscriptions</h2>
          <p>Manage your active plans</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">↻</div>
          <h3>No Active Subscriptions</h3>
          <p>Subscribe to a product to see your subscriptions here with real-time status updates.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2>Subscriptions</h2>
        <p>{subscriptions.length} plan{subscriptions.length !== 1 ? 's' : ''} — real-time updates</p>
      </div>

      {error && (
        <div className="error-banner">
          <span>Error: {error.message}</span>
        </div>
      )}

      <div className="list-stack">
        {subscriptions.map((sub) => (
          <div key={sub._id} className="list-item">
            <div className="list-item-header">
              <span className="list-item-amount">
                Subscription {sub.creemSubscriptionId.slice(-8)}
              </span>
              <StatusBadge status={sub.status} />
            </div>

            <div className="list-item-meta">
              <div className="meta-item">
                <span className="meta-label">Product</span>
                <span>{sub.productId}</span>
              </div>
              {sub.trialEnd && (
                <div className="meta-item">
                  <span className="meta-label">Trial ends</span>
                  <span>
                    {new Date(sub.trialEnd).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
              {sub.canceledAt && (
                <div className="meta-item">
                  <span className="meta-label">Canceled</span>
                  <span>
                    {new Date(sub.canceledAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>

            {/* Period progress bar */}
            <PeriodProgress start={sub.currentPeriodStart} end={sub.currentPeriodEnd} />

            {/* Cancel at period end warning */}
            {sub.cancelAtPeriodEnd && (
              <div className="cancel-warning">
                Cancels at period end — {new Date(sub.currentPeriodEnd).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            )}

            {/* Cancel button */}
            {sub.status === 'active' && !sub.canceledAt && (
              <div style={{ marginTop: 16 }}>
                <button
                  className="btn btn-danger"
                  onClick={() => handleCancel(sub.creemSubscriptionId)}
                  disabled={isLoading}
                >
                  {isLoading ? 'Canceling...' : 'Cancel Subscription'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
