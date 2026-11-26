import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const emptyFilters = { search: '', category: '', minPrice: '', maxPrice: '', sort: 'random' };

function Spinner() {
  return (
    <div className="loading-wrap">
      <div className="spinner" />
    </div>
  );
}

function StockBadge({ stock }) {
  if (stock === 0) return <span className="badge out-stock">Out of stock</span>;
  if (stock <= 5) return <span className="badge low-stock">Only {stock} left</span>;
  return <span className="badge in-stock">In stock</span>;
}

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

  /* hero search draft (separate from applied) */
  const [heroSearch, setHeroSearch] = useState('');

  useEffect(() => {
    api('/products/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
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
  const reset = () => { setFilters(emptyFilters); setApplied(emptyFilters); setPage(1); setHeroSearch(''); };

  /* Hero search submit */
  const heroSubmit = (e) => {
    e.preventDefault();
    const next = { ...emptyFilters, search: heroSearch };
    setFilters(next); setApplied(next); setPage(1);
    document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* Category chip click */
  const pickCategory = (cat) => {
    const next = { ...emptyFilters, category: cat === applied.category ? '' : cat };
    setFilters(next); setApplied(next); setPage(1);
    document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const add = async (id) => {
    setError('');
    try { await addItem(id, 1); setToast('Added to cart!'); } catch (e) { setError(e.message); }
  };

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <div className="hero">
        <span className="hero-eyebrow">New arrivals every week</span>
        <h1>
          Shop Smarter,<br />
          <span>Save Bigger</span>
        </h1>
        <p className="hero-sub">
          Thousands of products at unbeatable prices — browse, filter and find exactly what you need.
        </p>

        {/* Integrated search */}
        <form className="hero-search" onSubmit={heroSubmit}>
          <input
            placeholder="Search products, brands, categories…"
            value={heroSearch}
            onChange={(e) => setHeroSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        {/* Category quick-pick chips */}
        {categories.length > 0 && (
          <div className="hero-chips">
            {categories.slice(0, 8).map((c) => (
              <button
                key={c}
                type="button"
                className={`hero-chip${applied.category === c ? ' active' : ''}`}
                onClick={() => pickCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ══════════ FILTER BAR ══════════ */}
      <form className="filters" onSubmit={onSubmit}>
        <input
          name="search"
          placeholder="Search products…"
          value={filters.search}
          onChange={onChange}
        />
        <select name="category" value={filters.category} onChange={onChange}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input
          name="minPrice"
          type="number"
          min="0"
          placeholder="Min ₹"
          value={filters.minPrice}
          onChange={onChange}
          style={{ maxWidth: 110 }}
        />
        <input
          name="maxPrice"
          type="number"
          min="0"
          placeholder="Max ₹"
          value={filters.maxPrice}
          onChange={onChange}
          style={{ maxWidth: 110 }}
        />
        <select name="sort" value={filters.sort} onChange={onChange}>
          <option value="random">Random</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low → high</option>
          <option value="price_desc">Price: high → low</option>
        </select>
        <button type="submit">Apply</button>
        <button type="button" className="secondary" onClick={reset}>Reset</button>
      </form>

      {error && <div className="alert error">{error}</div>}

      {/* ══════════ GRID ══════════ */}
      <div id="product-grid">
        <div className="section-head">
          <p className="muted">{data.total} product{data.total !== 1 ? 's' : ''} found</p>
          {applied.category && (
            <span className="badge in-stock" style={{ cursor: 'pointer' }} onClick={() => pickCategory(applied.category)}>
              {applied.category} ✕
            </span>
          )}
        </div>

        {loading ? <Spinner /> : (
          <>
            {data.products.length === 0 && (
              <div className="empty-state">
                <span className="empty-icon"></span>
                <h3>No products found</h3>
                <p>Try adjusting your search or filters.</p>
                <button className="secondary" onClick={reset}>Clear filters</button>
              </div>
            )}
            <div className="grid">
              {data.products.map((p) => (
                <div className="card" key={p._id}>
                  <div className="card-img-wrap">
                    <Link to={`/products/${p._id}`}>
                      <img
                        className="card-img"
                        src={p.imageUrl || `https://placehold.co/400x280/eef2ff/4f46e5?text=${encodeURIComponent(p.name)}`}
                        alt={p.name}
                        loading="lazy"
                      />
                    </Link>
                  </div>
                  <p className="product-category">{p.category}</p>
                  <Link to={`/products/${p._id}`} className="product-name" style={{ color: 'var(--fg)' }}>
                    {p.name}
                  </Link>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <span className="price">₹{p.price.toLocaleString('en-IN')}</span>
                    <StockBadge stock={p.stock} />
                  </div>
                  {!isAdmin && (
                    <div style={{ marginTop: 10 }}>
                      {user
                        ? <button disabled={!p.stock} onClick={() => add(p._id)} style={{ width: '100%' }}>
                            {p.stock ? 'Add to cart' : 'Out of stock'}
                          </button>
                        : <Link to="/login" className="btn" style={{ width: '100%' }}>Login to buy</Link>
                      }
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ══════════ PAGER ══════════ */}
      {data.pages > 1 && (
        <div className="pager">
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span>Page {page} of {data.pages}</span>
          <button className="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next → </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-portal">
          <div className="toast success">{toast}</div>
        </div>
      )}
    </>
  );
}

