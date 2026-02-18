import { usePaymentsByEmail } from '../../../src/react-hooks';

interface PaymentListProps {
  userEmail: string;
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'succeeded':
      return 'status-badge status-succeeded';
    case 'pending':
    case 'processing':
      return 'status-badge status-pending';
    case 'failed':
    case 'canceled':
    case 'refunded':
      return 'status-badge status-failed';
    default:
      return 'status-badge';
  }
}

export default function PaymentList({ userEmail }: PaymentListProps) {
  const payments = usePaymentsByEmail(userEmail);

  if (payments === undefined) {
    return <div className="loading">Loading payments...</div>;
  }

  if (payments.length === 0) {
    return (
      <div className="card">
        <h2>No Payments Yet</h2>
        <p>Your payment history will appear here after you make a purchase.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Payment History</h2>
      <p style={{ color: '#666', marginBottom: '1rem' }}>
        Real-time updates powered by Convex
      </p>

      {payments.map((payment) => (
        <div key={payment._id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>
                {(payment.amount / 100).toFixed(2)} {payment.currency.toUpperCase()}
              </h3>
              <p style={{ margin: '0.25rem 0', color: '#666' }}>
                Payment ID: {payment.creemPaymentId}
              </p>
              {payment.customerInfo?.name && (
                <p style={{ margin: '0.25rem 0', color: '#666' }}>
                  Customer: {payment.customerInfo.name}
                </p>
              )}
              <p style={{ margin: '0.25rem 0', color: '#666' }}>
                Date: {new Date(payment.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span className={getStatusBadgeClass(payment.status)}>
              {payment.status.toUpperCase()}
            </span>
          </div>

          {payment.paymentMethod && (
            <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#999' }}>
              Method: {payment.paymentMethod}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
