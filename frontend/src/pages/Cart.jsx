import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { cart, updateItem, removeItem } = useCart();
  const [error, setError] = useState('');

  const run = async (fn) => {
    setError('');
    try { await fn(); } catch (e) { setError(e.message); }
  };

  if (!cart.items.length) return (
    <div className="empty-state" style={{ marginTop: 40 }}>
      <span className="empty-icon"></span>
      <h3>Your cart is empty</h3>
      <p>Looks like you haven't added anything yet. Start shopping!</p>
      <Link to="/" className="btn">Browse products</Link>
    </div>
  );

  return (
    <>
      <div className="section-head">
        <h2>Your cart</h2>
        <span className="muted">{cart.items.length} item{cart.items.length !== 1 ? 's' : ''}</span>
      </div>

      {error && <div className="alert error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="table-wrap">
        <table className="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th style={{ textAlign: 'center' }}>Price</th>
              <th style={{ textAlign: 'center' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Subtotal</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {cart.items.map(({ product, quantity }) => (
              <tr key={product._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={product.imageUrl || `https://placehold.co/60x60/eef2ff/4f46e5?text=P`}
                      alt={product.name}
                      style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div>
                      <p className="product-name">{product.name}</p>
                      <p className="product-category">{product.category}</p>
                    </div>
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span style={{ fontWeight: 600 }}>₹{product.price.toLocaleString('en-IN')}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <button
                      className="secondary sm"
                      style={{ width: 30, height: 30, padding: 0 }}
                      onClick={() => quantity > 1 && run(() => updateItem(product._id, quantity - 1))}
                      disabled={quantity <= 1}
                    >−</button>
                    <input
                      type="number"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      className="qty-input"
                      onChange={(e) => e.target.value && run(() => updateItem(product._id, Number(e.target.value)))}
                    />
                    <button
                      className="secondary sm"
                      style={{ width: 30, height: 30, padding: 0 }}
                      onClick={() => run(() => updateItem(product._id, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >+</button>
                  </div>
                </td>
                <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--brand)' }}>
                  ₹{(product.price * quantity).toLocaleString('en-IN')}
                </td>
                <td>
                  <button
                    className="link danger"
                    style={{ color: 'var(--danger)', fontSize: '.8rem' }}
                    onClick={() => run(() => removeItem(product._id))}
                  >✕ Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: 24,
        gap: 16,
        alignItems: 'center',
        flexWrap: 'wrap',
      }}>
        <div style={{ textAlign: 'right' }}>
          <p className="muted" style={{ marginBottom: 2 }}>Subtotal</p>
          <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--brand)' }}>
            ₹{cart.subtotal.toLocaleString('en-IN')}
          </span>
        </div>
        <Link to="/checkout" className="btn lg">Proceed to checkout → </Link>
      </div>
    </>
  );
}

