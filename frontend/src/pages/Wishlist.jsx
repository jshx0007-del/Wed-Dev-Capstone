import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import WishlistButton from '../components/WishlistButton.jsx';
import { ProductImage, StockNote, Spinner, Toast, EmptyState, money } from '../components/ui.jsx';

export default function Wishlist() {
  const { ids, ready, remove } = useWishlist();
  const { addItem } = useCart();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  /* Fetch details for any saved id not loaded yet, so price and stock are current */
  const missing = ids.filter((id) => !products[id]).join(',');
  useEffect(() => {
    if (!ready) return;
    if (!missing) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    Promise.all(missing.split(',').map((id) =>
      api(`/products/${id}`)
        .then((d) => d.product)
        .catch((e) => {
          if (e.status === 404) remove(id); // product no longer exists
          else if (!cancelled) setError(e.message);
          return null;
        })
    )).then((found) => {
      if (cancelled) return;
      setProducts((prev) => ({ ...prev, ...Object.fromEntries(found.filter(Boolean).map((p) => [p._id, p])) }));
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [ready, missing, remove]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const add = async (id) => {
    setError('');
    try { await addItem(id, 1); setToast('Added to cart.'); } catch (e) { setError(e.message); }
  };

  if (!ready || loading) return <Spinner />;

  const list = ids.map((id) => products[id]).filter(Boolean);

  return (
    <>
      {error && <div className="alert error" role="alert">{error}</div>}
      {!ids.length ? (
        <EmptyState title="Your wishlist is empty" text="Select the heart on any product to save it here.">
          <Link to="/" className="btn">Browse products</Link>
        </EmptyState>
      ) : (
        <>
          <div className="section-head">
            <div>
              <h1>Wishlist</h1>
              <p className="muted">Saved in this browser only.</p>
            </div>
            <span className="muted">{ids.length} item{ids.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="grid">
            {list.map((p) => (
              <article className="product" key={p._id}>
                <div className="photo-wrap">
                  <Link to={`/products/${p._id}`} className="product-photo"><ProductImage product={p} /></Link>
                  <WishlistButton product={p} />
                </div>
                <p className="category">{p.category}</p>
                <Link to={`/products/${p._id}`} className="product-name">{p.name}</Link>
                <div className="product-meta">
                  <span className="price">{money(p.price)}</span>
                  <StockNote stock={p.stock} />
                </div>
                <div className="product-action">
                  <button type="button" className="secondary block" disabled={!p.stock} onClick={() => add(p._id)}>
                    {p.stock ? 'Add to cart' : 'Out of stock'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      <Toast message={toast} />
    </>
  );
}
