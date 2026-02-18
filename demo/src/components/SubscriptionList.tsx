import { useSubscriptionsByEmail, useManageSubscription } from '../../../src/react-hooks';

interface SubscriptionListProps {
  userEmail: string;
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'active':
    case 'trialing':
      return 'status-badge status-active';
    case 'past_due':
      return 'status-badge status-pending';
    case 'canceled':
    case 'paused':
      return 'status-badge status-canceled';
    default:
      return 'status-badge';
  }
}

export default function SubscriptionList({ userEmail }: SubscriptionListProps) {
  const subscriptions = useSubscriptionsByEmail(userEmail);
  const { cancelSubscription, isLoading, error } = useManageSubscription();

  const handleCancel = async (subscriptionId: string) => {
    try {
      await cancelSubscription(subscriptionId);
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
    }
  };

  if (subscriptions === undefined) {
    return <div className="loading">Loading subscriptions...</div>;
  }

  if (subscriptions.length === 0) {
    return (
      <div className="card">
        <h2>No Active Subscriptions</h2>
        <p>Your subscriptions will appear here after you subscribe to a product.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>My Subscriptions</h2>
      <p style={{ color: '#666', marginBottom: '1rem' }}>
        Real-time status updates via Convex reactivity
      </p>

      {error && <div className="error">Error: {error.message}</div>}

      {subscriptions.map((subscription) => (
        <div key={subscription._id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>
                Subscription {subscription.creemSubscriptionId}
              </h3>
              <p style={{ margin: '0.25rem 0', color: '#666' }}>
                Product ID: {subscription.productId}
              </p>
              <p style={{ margin: '0.25rem 0', color: '#666' }}>
                Current period: {new Date(subscription.currentPeriodStart).toLocaleDateString()} -{' '}
                {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </p>
              {subscription.trialEnd && (
                <p style={{ margin: '0.25rem 0', color: '#f59e0b' }}>
                  Trial ends: {new Date(subscription.trialEnd).toLocaleDateString()}
                </p>
              )}
            </div>
            <span className={getStatusBadgeClass(subscription.status)}>
              {subscription.status.toUpperCase()}
            </span>
          </div>

          {subscription.cancelAtPeriodEnd && (
            <p style={{ marginTop: '1rem', color: '#f59e0b' }}>
              ⚠️ Will cancel at period end
            </p>
          )}

          {subscription.canceledAt && (
            <p style={{ marginTop: '1rem', color: '#666' }}>
              Canceled on: {new Date(subscription.canceledAt).toLocaleDateString()}
            </p>
          )}

          {subscription.status === 'active' && !subscription.canceledAt && (
            <button
              onClick={() => handleCancel(subscription.creemSubscriptionId)}
              disabled={isLoading}
              style={{
                marginTop: '1rem',
                backgroundColor: '#ef4444',
                borderColor: '#ef4444',
              }}
            >
              {isLoading ? 'Canceling...' : 'Cancel Subscription'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
