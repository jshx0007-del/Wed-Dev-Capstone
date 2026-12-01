import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import WishlistButton from '../components/WishlistButton.jsx';
import { useCart } from '../context/CartContext.jsx';
import { Icon, ProductImage, StockNote, Spinner, Toast, EmptyState, money } from '../components/ui.jsx';

const emptyFilters = { search: '', category: '', minPrice: '', maxPrice: '', sort: 'random' };

export default function Home() {
  const { user, isAdmin } = useAuth();
  const { addItem } = useCart();

  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ products: [], pages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  /* newest products shown in the hero */
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api('/products/categories').then((d) => setCategories(d.categories)).catch(() => {});
    api('/products?limit=3&sort=newest').then((d) => setFeatured(d.products)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ page, limit: 8 });
    Object.entries(applied).forEach(([k, v]) => v && qs.set(k, v));
    api(`/products?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [applied, page]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const onSubmit = (e) => { e.preventDefault(); setPage(1); setApplied(filters); };
  const reset = () => { setFilters(emptyFilters); setApplied(emptyFilters); setPage(1); };

  const scrollToProducts = () =>
    document.getElementById('product-grid')?.scrollIntoView({ block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  /* Category and sort apply immediately, keeping the other applied filters */
  const applyNow = (patch) => {
    setFilters({ ...filters, ...patch }); setApplied({ ...applied, ...patch }); setPage(1);
  };

  const add = async (id) => {
    setError('');
    try { await addItem(id, 1); setToast('Added to cart.'); } catch (e) { setError(e.message); }
  };

  const filtered = ['search', 'category', 'minPrice', 'maxPrice'].some((k) => applied[k]);

  return (
    <>
      <section className={`hero${featured.length ? '' : ' solo'}`}>
        <div>
          <h1>Good things, easy to find.</h1>
          <p>Browse the shop, compare prices and pay in cash when your order arrives.</p>
          <button type="button" className="btn lg" onClick={scrollToProducts}>Browse products</button>
        </div>
        {featured.length > 0 && (
          <div className="hero-window" aria-label="Newest products">
            {featured.map((p) => (
              <Link to={`/products/${p._id}`} className="hero-tile" key={p._id}>
                <div className="frame"><ProductImage product={p} /></div>
                <span className="name">{p.name}</span>
                <span className="cost">{money(p.price)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div id="product-grid" className="catalogue">
        <div className="section-head">
          <div>
            <h2>{applied.category || 'All products'}</h2>
            <p className="muted">{data.total} product{data.total !== 1 ? 's' : ''}</p>
          </div>
          {filtered && <button type="button" className="link" onClick={reset}>Clear filters</button>}
        </div>

        {categories.length > 0 && (
          <div className="chips" role="group" aria-label="Category">
            {['', ...categories].map((c) => (
              <button key={c || 'all'} type="button" aria-pressed={applied.category === c}
                onClick={() => applyNow({ category: c })}>
                {c || 'All'}
              </button>
            ))}
          </div>
        )}

        <form className="filters" onSubmit={onSubmit}>
          <div className="search-field">
            <Icon name="search" />
            <input name="search" aria-label="Search products" placeholder="Search products" value={filters.search} onChange={onChange} />
          </div>
          <input name="minPrice" type="number" min="0" aria-label="Minimum price" placeholder="Min ₹" value={filters.minPrice} onChange={onChange} />
          <input name="maxPrice" type="number" min="0" aria-label="Maximum price" placeholder="Max ₹" value={filters.maxPrice} onChange={onChange} />
          <select name="sort" aria-label="Sort by" value={filters.sort} onChange={(e) => applyNow({ sort: e.target.value })}>
            <option value="random">Sort: Random</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <button type="submit">Search</button>
          <button type="button" className="secondary" onClick={reset}>Reset</button>
        </form>

        {error && <div className="alert error" role="alert">{error}</div>}

        {loading ? <Spinner /> : (
          <>
            {data.products.length === 0 && (
              <EmptyState title="No products found" text="Try a different search or price range.">
                <button type="button" className="secondary" onClick={reset}>Clear filters</button>
              </EmptyState>
            )}
            <div className="grid">
              {data.products.map((p) => (
                <article className="product" key={p._id}>
                  <div className="photo-wrap">
                    <Link to={`/products/${p._id}`} className="product-photo">
                      <ProductImage product={p} />
                    </Link>
                    <WishlistButton product={p} />
                  </div>
                  <p className="category">{p.category}</p>
                  <Link to={`/products/${p._id}`} className="product-name">{p.name}</Link>
                  <div className="product-meta">
                    <span className="price">{money(p.price)}</span>
                    <StockNote stock={p.stock} />
                  </div>
                  {!isAdmin && (
                    <div className="product-action">
                      {user
                        ? <button type="button" className="secondary block" disabled={!p.stock} onClick={() => add(p._id)}>
                            {p.stock ? 'Add to cart' : 'Out of stock'}
                          </button>
                        : <Link to="/login" className="btn secondary block">Sign in to buy</Link>
                      }
                    </div>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {data.pages > 1 && (
        <div className="pager">
          <button type="button" className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button type="button" className="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      <Toast message={toast} />
    </>
  );
}
