import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useCart } from '../context/CartContext';
import { handleImageError, resolveImageUrl } from '../utils/image';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { addItem, openDrawer } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);

    apiRequest(`/products/${idOrSlug}`)
      .then((data) => {
        if (!cancelled) setProduct(data.product);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1.25rem' }}>
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || 'Product not found'}</div>
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAdded(true);
    openDrawer();
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/" className="btn btn-ghost">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>

      <div className="detail-layout">
        <div
          className="card"
          style={{
            overflow: 'hidden',
            background: 'var(--bg-subtle)',
            aspectRatio: '4 / 3',
          }}
        >
          <img
            src={resolveImageUrl(product.image, product.slug)}
            alt={product.name}
            onError={handleImageError}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div className="form-stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.86rem' }}>
            <span className="pill active" style={{ pointerEvents: 'none' }}>
              {product.category}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>{product.brand}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={14} fill="currentColor" style={{ color: 'var(--warning)' }} />
              {product.rating.toFixed(1)} ({product.numReviews} reviews)
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: '2rem', lineHeight: 1.2 }}>{product.name}</h1>

          <div className="price-group">
            <span className="price" style={{ fontSize: '1.65rem' }}>
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="compare-price" style={{ fontSize: '1.05rem' }}>
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0' }}>{product.description}</p>

          <div>
            {product.stock > 0 ? (
              <span className="status-badge status-success">
                In stock — {product.stock} available
              </span>
            ) : (
              <span className="status-badge status-danger">Currently out of stock</span>
            )}
          </div>

          {product.tags?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: '0.78rem',
                    padding: '0.22rem 0.6rem',
                    borderRadius: 999,
                    background: 'var(--bg-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginTop: '0.5rem' }}>
            <div className="qty-control">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={product.stock === 0}
              onClick={handleAddToCart}
              style={{ flex: 1, padding: '0.75rem 1.25rem' }}
            >
              {added ? <Check size={17} /> : <ShoppingCart size={17} />}
              <span>{product.stock === 0 ? 'Out of Stock' : added ? 'Added to Cart' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
