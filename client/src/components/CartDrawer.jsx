import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { handleImageError, resolveImageUrl } from '../utils/image';

export default function CartDrawer() {
  const {
    items,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, 100 - subtotal);

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  return (
    <div className="drawer-backdrop" onClick={closeDrawer} role="presentation">
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping cart drawer"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={19} /> Your Cart
          </h2>
          <button type="button" className="btn-icon" onClick={closeDrawer} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            marginTop: '0.85rem',
            padding: '0.65rem 0.85rem',
            borderRadius: '8px',
            background: 'var(--bg-subtle)',
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
          }}
        >
          {remainingForFreeShipping === 0 && subtotal > 0
            ? 'You unlocked free standard shipping!'
            : `Add $${remainingForFreeShipping.toFixed(2)} more for free shipping (orders $100+).`}
        </div>

        <div className="drawer-items">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '1rem' }}>Your cart is currently empty.</p>
              <button type="button" className="btn btn-primary" onClick={closeDrawer}>
                Browse Products
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div className="cart-item-row" key={item.productId}>
                <img
                  src={resolveImageUrl(item.image, item.slug)}
                  alt={item.name}
                  onError={handleImageError}
                  style={{
                    width: 64,
                    height: 54,
                    objectFit: 'cover',
                    borderRadius: 6,
                    background: 'var(--bg-subtle)',
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <Link
                    to={`/products/${item.slug || item.productId}`}
                    onClick={closeDrawer}
                    style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}
                  >
                    {item.name}
                  </Link>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    ${item.price.toFixed(2)}
                  </div>
                  <div className="qty-control" style={{ marginTop: 6 }}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => removeItem(item.productId)}
                  aria-label={`Remove ${item.name}`}
                  style={{ padding: '0.4rem' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <Link to="/cart" onClick={closeDrawer} className="btn btn-outline">
                View Cart
              </Link>
              <button type="button" className="btn btn-primary" onClick={handleCheckout}>
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
