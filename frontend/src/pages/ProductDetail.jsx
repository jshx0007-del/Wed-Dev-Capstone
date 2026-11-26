import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    api(`/products/${id}`)
      .then((d) => setProduct(d.product))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  if (error && !product) return (
    <div className="empty-state">
      <span className="empty-icon"></span>
      <h3>Product not found</h3>
      <p>{error}</p>
      <button className="secondary" onClick={() => navigate('/')}>← Back to shop</button>
    </div>
  );
  if (!product) return <div className="loading-wrap"><div className="spinner" /></div>;

  const add = async () => {
    setError('');
    try { await addItem(product._id, Number(qty)); setToast('Added to cart!'); }
    catch (e) { setError(e.message); }
  };

  const stockBadge = () => {
    if (product.stock === 0) return <span className="badge out-stock">Out of stock</span>;
    if (product.stock <= 5) return <span className="badge low-stock">Only {product.stock} left</span>;
    return <span className="badge in-stock">In stock ({product.stock})</span>;
  };

  return (
    <div className="detail">
      <div className="detail-img-wrap">
        <img
          className="detail-img"
          src={product.imageUrl || `https://placehold.co/600x450/eef2ff/4f46e5?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
        />
      </div>

      <div className="detail-info">
        <div>
          <p className="breadcrumb">
            <Link to="/">Shop</Link> › {product.category}
          </p>
        </div>
        <div>
          <p className="product-category">{product.category}</p>
          <h1 style={{ marginTop: 4 }}>{product.name}</h1>
        </div>
        <span className="price lg">₹{product.price.toLocaleString('en-IN')}</span>
        {stockBadge()}
        {product.description && (
          <p style={{ color: 'var(--fg-muted)', fontSize: '.9rem', lineHeight: 1.7 }}>
            {product.description}
          </p>
        )}
        {error && <div className="alert error">{error}</div>}
        {toast && <div className="alert success">{toast} — <Link to="/cart">View cart</Link></div>}
        {!isAdmin && (
          <div>
            {user ? (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="secondary sm"
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    style={{ width: 36, height: 36, padding: 0 }}
                  >−</button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                    style={{ width: 64, textAlign: 'center' }}
                  />
                  <button
                    className="secondary sm"
                    type="button"
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    disabled={qty >= product.stock}
                    style={{ width: 36, height: 36, padding: 0 }}
                  >+</button>
                </div>
                <button disabled={!product.stock} onClick={add} className="lg" style={{ flex: 1 }}>
                  Add to cart
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn lg" style={{ marginTop: 8, width: '100%' }}>
                Login to buy
              </Link>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className="toast-portal">
          <div className="toast success">{toast}</div>
        </div>
      )}
    </div>
  );
}

