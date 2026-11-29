import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { handleImageError } from '../utils/image';

const HERO_IMAGE = '/products/hero.jpg';

export default function HomePage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    apiRequest('/products/categories')
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({
      sort,
      page: String(page),
      limit: '8',
    });
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    if (category !== 'All') params.set('category', category);
    if (inStockOnly) params.set('inStock', 'true');

    apiRequest(`/products?${params.toString()}`)
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load products.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, category, sort, inStockOnly, page]);

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">New Collection · 2026</span>
          <h1>Quiet essentials for desk, sound, and travel.</h1>
          <p>
            Thoughtfully crafted audio, ergonomic workspace tools, and everyday carry—designed with
            honest materials and zero clutter.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <a href="#catalog" className="btn btn-primary">
              Shop Catalog
            </a>
            {!authLoading &&
              (isAuthenticated ? (
                <Link to="/orders" className="btn btn-outline">
                  My Orders
                </Link>
              ) : (
                <Link to="/register" className="btn btn-outline">
                  Create Account
                </Link>
              ))}
          </div>
        </div>

        <div className="hero-media">
          <img
            src={HERO_IMAGE}
            alt="Minimalist workspace with laptop and accessories"
            onError={handleImageError}
          />
        </div>
      </section>

      <section id="catalog">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              type="search"
              className="input"
              placeholder="Search headphones, keyboards, backpacks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
          </div>

          <div className="filter-controls">
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.88rem',
                color: 'var(--text-muted)',
              }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
              />
              In stock only
            </label>

            <select
              className="select"
              style={{ width: 'auto', minWidth: 170 }}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="category-pills" role="tablist" aria-label="Product categories">
          <button
            type="button"
            className={`pill ${category === 'All' ? 'active' : ''}`}
            onClick={() => {
              setCategory('All');
              setPage(1);
            }}
          >
            All ({categories.reduce((acc, c) => acc + c.count, 0) || total})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`pill ${category === cat.name ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat.name);
                setPage(1);
              }}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {error && (
          <div className="alert alert-error">
            <strong>Could not load catalog:</strong> {error}. Make sure the Express API and MongoDB
            are running and run <code>npm run seed</code> to populate sample products.
          </div>
        )}

        {loading ? (
          <div className="product-grid">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="card"
                style={{ height: 320, background: 'var(--bg-subtle)', opacity: 0.6 }}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <h3 style={{ marginTop: 0 }}>No matching products found</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Try clearing your search or selecting another category.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setInStockOnly(false);
                setPage(1);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {pages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Page {page} of {pages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
