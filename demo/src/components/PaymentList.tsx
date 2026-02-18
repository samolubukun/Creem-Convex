import { usePaymentsByEmail } from 'convex-creem';

interface PaymentListProps {
  userEmail: string;
}

function StatusBadge({ status }: { status: string }) {
  const statusClass = (() => {
    switch (status) {
      case 'succeeded': return 'status-succeeded';
      case 'pending': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'failed': return 'status-failed';
      case 'canceled': return 'status-canceled';
      case 'refunded': return 'status-refunded';
      default: return '';
    }
  })();

  return (
    <span className={`status-badge ${statusClass}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export default function PaymentList({ userEmail }: PaymentListProps) {
  const payments = usePaymentsByEmail(userEmail);

  if (payments === undefined) {
    return (
      <div>
        <div className="section-header">
          <h2>Payments</h2>
          <p>Your transaction history</p>
        </div>
        <div className="list-stack">
          {[1, 2, 3].map((i) => (
            <div key={i} className="list-item">
              <div className="skeleton" style={{ height: 20, width: '30%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '45%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div>
        <div className="section-header">
          <h2>Payments</h2>
          <p>Your transaction history</p>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">↗</div>
          <h3>No Payments Yet</h3>
          <p>Your payment history will appear here after you make a purchase.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2>Payments</h2>
        <p>{payments.length} transaction{payments.length !== 1 ? 's' : ''} — real-time via Convex</p>
      </div>

      <div className="list-stack">
        {payments.map((payment) => (
          <div key={payment._id} className="list-item">
            <div className="list-item-header">
              <span className="list-item-amount">
                {(payment.amount / 100).toFixed(2)}{' '}
                {payment.currency.toUpperCase()}
              </span>
              <StatusBadge status={payment.status} />
            </div>

            <div className="list-item-meta">
              <div className="meta-item">
                <span className="meta-label">ID</span>
                <span>{payment.creemPaymentId}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Date</span>
                <span>{new Date(payment.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}</span>
              </div>
              {payment.paymentMethod && (
                <div className="meta-item">
                  <span className="meta-label">Method</span>
                  <span>{payment.paymentMethod}</span>
                </div>
              )}
              {payment.customerInfo?.name && (
                <div className="meta-item">
                  <span className="meta-label">Customer</span>
                  <span>{payment.customerInfo.name}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
