import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cart.items.length) return (
    <div className="empty-state" style={{ marginTop: 40 }}>
      <span className="empty-icon"></span>
      <h3>Nothing to checkout</h3>
      <p>Your cart is empty. Add some products first.</p>
      <Link to="/" className="btn">Go shopping</Link>
    </div>
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await api('/orders', { method: 'POST', body: { shippingAddress: address } });
      await refresh();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <>
      <div className="section-head">
        <h2>Checkout</h2>
      </div>

      <div className="checkout-layout">
        {/* Form */}
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="admin-form-wrap">
            <h3 style={{ marginBottom: 16 }}>Shipping details</h3>
            {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
            <label>
              Delivery address
              <textarea
                required
                minLength={5}
                rows={4}
                placeholder="House / flat no., Street, City, State – PIN"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </label>
          </div>

          <div className="admin-form-wrap" style={{ background: 'var(--brand-light)', border: '1px solid var(--brand-mid)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.4rem' }}>💵</span>
              <div>
                <p style={{ fontWeight: 700 }}>Cash on Delivery</p>
                <p className="muted">Pay when your order arrives — no card needed.</p>
              </div>
            </div>
          </div>

          <button type="submit" disabled={busy} className="lg">
            {busy ? '⏳ Placing order…' : 'Place order'}
          </button>
        </form>

        {/* Summary */}
        <div className="checkout-summary">
          <h3>Order summary</h3>
          <hr className="auth-divider" style={{ margin: '12px 0 16px' }} />
          {cart.items.map(({ product, quantity }) => (
            <div key={product._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: '.875rem' }}>
              <div>
                <p style={{ fontWeight: 600 }}>{product.name}</p>
                <p className="muted">× {quantity}</p>
              </div>
              <span style={{ fontWeight: 700 }}>₹{(product.price * quantity).toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <p style={{ fontWeight: 700, fontSize: '1rem' }}>Total</p>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--brand)' }}>
              ₹{cart.subtotal.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="muted" style={{ marginTop: 10, fontSize: '.8rem' }}>
            Free delivery · COD available
          </p>
        </div>
      </div>
    </>
  );
}

