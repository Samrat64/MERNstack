import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { apiRequest } from '../api/client';

const STATUS_STYLE = {
  Processing: 'status-warning',
  Shipped: 'status-warning',
  Delivered: 'status-success',
  Cancelled: 'status-danger',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/orders/mine')
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message || 'Unable to load orders'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <h1 style={{ marginTop: 0 }}>My Orders</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <Package size={36} style={{ color: 'var(--text-muted)', marginBottom: 8 }} />
          <h2 style={{ marginTop: 0 }}>No orders yet</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Once you complete checkout, your order receipts and tracking statuses appear here.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="form-stack">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="card"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>Order #{order._id.slice(-8).toUpperCase()}</div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {new Date(order.createdAt).toLocaleString()} · {order.orderItems.length} item(s)
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className={`status-badge ${STATUS_STYLE[order.status] || ''}`}>
                  {order.status}
                </span>
                <strong style={{ fontSize: '1.08rem' }}>${order.totalPrice.toFixed(2)}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
