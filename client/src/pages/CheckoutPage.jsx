import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, shipping, tax, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h1 style={{ marginTop: 0 }}>No items to check out</h1>
          <Link to="/" className="btn btn-primary">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (field) => (e) => {
    setShippingAddress((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          orderItems: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          shippingAddress,
          paymentMethod,
        }),
      });
      clearCart();
      navigate(`/orders/${data.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginTop: 0 }}>Checkout</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="split-layout">
        <form onSubmit={handleSubmit} className="card form-stack" style={{ padding: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Shipping Information</h2>

          <div>
            <label className="field-label" htmlFor="fullName">
              Full Name
            </label>
            <input
              id="fullName"
              className="input"
              required
              value={shippingAddress.fullName}
              onChange={handleChange('fullName')}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="address">
              Street Address
            </label>
            <input
              id="address"
              className="input"
              required
              placeholder="742 Evergreen Terrace"
              value={shippingAddress.address}
              onChange={handleChange('address')}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div>
              <label className="field-label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                className="input"
                required
                value={shippingAddress.city}
                onChange={handleChange('city')}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="postalCode">
                Postal Code
              </label>
              <input
                id="postalCode"
                className="input"
                required
                value={shippingAddress.postalCode}
                onChange={handleChange('postalCode')}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="country">
              Country
            </label>
            <input
              id="country"
              className="input"
              required
              value={shippingAddress.country}
              onChange={handleChange('country')}
            />
          </div>

          <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.15rem' }}>Payment Method</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {['Card', 'PayPal', 'Cash on Delivery'].map((method) => (
              <label
                key={method}
                className={`pill ${paymentMethod === method ? 'active' : ''}`}
                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                  style={{ display: 'none' }}
                />
                {method}
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ marginTop: '0.5rem', padding: '0.82rem' }}
          >
            <Lock size={16} />
            <span>{submitting ? 'Placing Order...' : `Place Order ($${total.toFixed(2)})`}</span>
          </button>
        </form>

        <aside className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Items ({items.length})</h2>
          <div className="form-stack" style={{ gap: '0.75rem', marginBottom: '1rem' }}>
            {items.map((item) => (
              <div
                key={item.productId}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
          <div className="form-stack" style={{ gap: '0.55rem', marginTop: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem' }}>
              <strong>Total</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
