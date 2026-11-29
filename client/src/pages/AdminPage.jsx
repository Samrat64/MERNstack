import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Workspace',
  brand: '',
  image: '/products/keyboard.jpg',
  stock: '10',
};

export default function AdminPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      const [prodData, orderData] = await Promise.all([
        apiRequest('/products?limit=48'),
        apiRequest('/orders'),
      ]);
      setProducts(prodData.products || []);
      setOrders(orderData.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });
      setForm(EMPTY_FORM);
      setMessage('Product created.');
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not create product');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete product');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      const data = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      setError(err.message || 'Could not update order status');
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginTop: 0 }}>Admin Store Dashboard</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="split-layout">
        <div className="form-stack">
          <div className="card" style={{ padding: '1.35rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Catalog ({products.length})</h2>
            <div className="form-stack" style={{ gap: '0.65rem' }}>
              {products.map((product) => (
                <div
                  key={product._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.75rem',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                >
                  <div>
                    <strong>{product.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {product.category} · ${product.price.toFixed(2)} · Stock: {product.stock}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDeleteProduct(product._id)}
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '1.35rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Customer Orders ({orders.length})</h2>
            <div className="form-stack" style={{ gap: '0.65rem' }}>
              {orders.map((order) => (
                <div
                  key={order._id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.75rem',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                >
                  <div>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong> —{' '}
                    {order.user?.name || 'Customer'}
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      ${order.totalPrice.toFixed(2)} · {order.orderItems.length} item(s)
                    </div>
                  </div>
                  <select
                    className="select"
                    style={{ width: 'auto' }}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleCreateProduct} className="card form-stack" style={{ padding: '1.35rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Add New Product</h2>
          <div>
            <label className="field-label" htmlFor="p-name">
              Name
            </label>
            <input
              id="p-name"
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="field-label" htmlFor="p-brand">
                Brand
              </label>
              <input
                id="p-brand"
                className="input"
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-cat">
                Category
              </label>
              <select
                id="p-cat"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Audio">Audio</option>
                <option value="Workspace">Workspace</option>
                <option value="Carry">Carry</option>
                <option value="Home">Home</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="field-label" htmlFor="p-price">
                Price ($)
              </label>
              <input
                id="p-price"
                type="number"
                step="0.01"
                min="0"
                className="input"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-stock">
                Stock
              </label>
              <input
                id="p-stock"
                type="number"
                min="0"
                className="input"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="p-img">
              Image Path / URL
            </label>
            <input
              id="p-img"
              className="input"
              required
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="p-desc">
              Description
            </label>
            <textarea
              id="p-desc"
              rows={3}
              className="textarea"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create Product
          </button>
        </form>
      </div>
    </div>
  );
}
