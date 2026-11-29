import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { handleImageError, resolveImageUrl } from '../utils/image';

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const justPlaced = Boolean(location.state?.justPlaced);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/orders/${id}`)
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err.message || 'Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container">Loading order receipt...</div>;
  if (error || !order) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || 'Order not found'}</div>
        <Link to="/orders" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/orders" className="btn btn-ghost">
          <ArrowLeft size={16} /> All Orders
        </Link>
      </div>

      {justPlaced && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={18} />
          <span>Order placed successfully! A receipt summary is shown below.</span>
        </div>
      )}

      <div className="split-layout">
        <div className="card form-stack" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ margin: 0, fontSize: '1.4rem' }}>
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <span className="status-badge status-success">{order.status}</span>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Placed on {new Date(order.createdAt).toLocaleString()} · Payment: {order.paymentMethod}{' '}
            ({order.isPaid ? 'Paid' : 'Pending'})
          </div>

          <div>
            <h3 style={{ marginBottom: '0.35rem' }}>Shipping Address</h3>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.address}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.postalCode},{' '}
              {order.shippingAddress.country}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.65rem' }}>Items</h3>
            <div className="form-stack" style={{ gap: '0.75rem' }}>
              {order.orderItems.map((item, idx) => (
                <div
                  key={`${item.product}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      onError={handleImageError}
                      style={{
                        width: 48,
                        height: 40,
                        objectFit: 'cover',
                        borderRadius: 6,
                        background: 'var(--bg-subtle)',
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        ${item.price.toFixed(2)} × {item.quantity}
                      </div>
                    </div>
                  </div>
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Totals</h2>
          <div className="form-stack" style={{ gap: '0.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Items</span>
              <span>${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
              <span>{order.shippingPrice === 0 ? 'Free' : `$${order.shippingPrice.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tax</span>
              <span>${order.taxPrice.toFixed(2)}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.12rem' }}>
              <strong>Total</strong>
              <strong>${order.totalPrice.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
