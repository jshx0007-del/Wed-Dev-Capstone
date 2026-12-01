import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import WishlistButton from '../components/WishlistButton.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ProductImage, StockNote, Spinner, EmptyState, QtyStepper, money } from '../components/ui.jsx';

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
    <EmptyState title="Product not found" text={error}>
      <button type="button" className="secondary" onClick={() => navigate('/')}>Back to shop</button>
    </EmptyState>
  );
  if (!product) return <Spinner />;

  const add = async () => {
    setError('');
    try { await addItem(product._id, Number(qty)); setToast('Added to cart.'); }
    catch (e) { setError(e.message); }
  };

  const clamp = (n) => Math.max(1, Math.min(product.stock, n));

  return (
    <div className="detail">
      <div className="photo-wrap">
        <div className="detail-photo">
          <ProductImage product={product} />
        </div>
        <WishlistButton product={product} />
      </div>

      <div className="detail-info">
        <p className="breadcrumb"><Link to="/">Shop</Link> / {product.category}</p>
        <h1>{product.name}</h1>
        <span className="price lg">{money(product.price)}</span>
        <StockNote stock={product.stock} showCount />
        {product.description && <p className="description">{product.description}</p>}
        {error && <div className="alert error" role="alert">{error}</div>}
        {toast && <div className="alert success" role="status">{toast} <Link to="/cart">View cart</Link></div>}
        {!isAdmin && (
          user ? (
            <div className="buy-row">
              <QtyStepper value={qty} max={product.stock}
                onStep={(n) => setQty(clamp(n))}
                onInput={(e) => setQty(clamp(Number(e.target.value)))} />
              <button type="button" disabled={!product.stock} onClick={add} className="lg">
                {product.stock ? 'Add to cart' : 'Out of stock'}
              </button>
            </div>
          ) : (
            <div className="buy-row"><Link to="/login" className="btn lg">Sign in to buy</Link></div>
          )
        )}
      </div>
    </div>
  );
}
