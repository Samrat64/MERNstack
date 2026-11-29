import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { handleImageError, resolveImageUrl } from '../utils/image';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="card product-card">
      <Link to={`/products/${product.slug}`} className="product-thumb">
        {hasDiscount && <span className="discount-tag">-{discountPct}%</span>}
        <img
          src={resolveImageUrl(product.image, product.slug)}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
        />
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Star size={13} fill="currentColor" style={{ color: 'var(--warning)' }} />
            {product.rating.toFixed(1)} ({product.numReviews})
          </span>
        </div>

        <Link to={`/products/${product.slug}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>

        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          {product.brand} ·{' '}
          {product.stock > 0 ? (
            <span style={{ color: 'var(--success)' }}>{product.stock} in stock</span>
          ) : (
            <span style={{ color: 'var(--danger)' }}>Out of stock</span>
          )}
        </div>

        <div className="product-footer">
          <div className="price-group">
            <span className="price">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="compare-price">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={product.stock === 0}
            onClick={handleAdd}
            style={{ padding: '0.5rem 0.78rem', fontSize: '0.84rem' }}
          >
            {added ? <Check size={15} /> : <ShoppingCart size={15} />}
            <span>{product.stock === 0 ? 'Sold Out' : added ? 'Added' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
