import { useState } from 'react';
import { Link } from 'react-router-dom';

const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.5 19 19M5 19l1.5-1.5M17.500 6.5 19 5" /></>,
  moon: <path d="M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.5Z" />,
  heart: <path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20Z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  cash: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.500" /></>,
  check: <path d="m5 12.5 4.500 4.500L19 7.5" />,
};

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/* Falls back to the product's initial when there is no image or it fails to load. */
export function ProductImage({ product, className = '' }) {
  const [failed, setFailed] = useState('');
  const src = product.imageUrl;
  if (!src || failed === src) {
    return <span className={`img-fallback ${className}`} role="img" aria-label={product.name}>{product.name?.[0]}</span>;
  }
  return <img className={className} src={src} alt={product.name} loading="lazy" onError={() => setFailed(src)} />;
}

export function StockNote({ stock, showCount = false }) {
  if (stock === 0) return <span className="stock out">Out of stock</span>;
  if (stock <= 5) return <span className="stock low">Only {stock} left</span>;
  return <span className="stock ok">In stock{showCount ? ` (${stock})` : ''}</span>;
}

export function Spinner() {
  return <div className="loading-wrap" role="status" aria-label="Loading"><div className="spinner" /></div>;
}

export function Toast({ message }) {
  return (
    <div className="toast-portal" role="status">
      {message && <div className="toast"><Icon name="check" />{message}</div>}
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}

export function QtyStepper({ value, max, onStep, onInput }) {
  return (
    <div className="stepper">
      <button type="button" onClick={() => onStep(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">−</button>
      <input type="number" min="1" max={max} value={value} onChange={onInput} aria-label="Quantity" />
      <button type="button" onClick={() => onStep(value + 1)} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}

export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const shortId = (id) => `#${id.slice(-8).toUpperCase()}`;
export const initialsOf = (name) =>
  name ? name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '?';
export const formatDate = (d, month = 'long') =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month, year: 'numeric' });
