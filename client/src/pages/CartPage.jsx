import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { handleImageError, resolveImageUrl } from '../utils/image';

export default function CartPage() {
  const { items, subtotal, shipping, tax, total, updateQuantity, removeItem, clearCart } =
    useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <h1 style={{ marginTop: 0 }}>Your shopping cart is empty</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Discover headphones, mechanical keyboards, lamps, and travel gear in the catalog.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <h1 style={{ margin: 0 }}>Shopping Cart</h1>
        <button type="button" className="btn btn-ghost" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="split-layout">
        <div className="form-stack">
          {items.map((item) => (
            <div
              key={item.productId}
              className="card"
              style={{
                padding: '1rem',
                display: 'grid',
                gridTemplateColumns: '88px 1fr auto',
                gap: '1rem',
                alignItems: 'center',
              }}
            >
              <img
                src={resolveImageUrl(item.image, item.slug)}
                alt={item.name}
                onError={handleImageError}
                style={{
                  width: 88,
                  height: 72,
                  objectFit: 'cover',
                  background: 'var(--bg-subtle)',
                  borderRadius: 8,
                }}
              />
              <div>
                <Link
                  to={`/products/${item.slug || item.productId}`}
                  style={{ fontWeight: 600, fontSize: '1.02rem' }}
                >
                  {item.name}
                </Link>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 2 }}>
                  ${item.price.toFixed(2)} each
                </div>
                <div className="qty-control" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 6 }}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => removeItem(item.productId)}
                >
                  <Trash2 size={15} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Order Summary</h2>
          <div className="form-stack" style={{ gap: '0.65rem', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', width: '100%' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.12rem' }}>
              <strong>Total</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1.25rem', padding: '0.78rem' }}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={16} />
          </button>
        </aside>
      </div>
    </div>
  );
}
