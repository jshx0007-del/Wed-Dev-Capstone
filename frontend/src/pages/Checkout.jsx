import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { Icon, EmptyState, money } from '../components/ui.jsx';

export default function Checkout() {
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!cart.items.length) return (
    <EmptyState title="Nothing to check out" text="Your cart is empty. Add some products first.">
      <Link to="/" className="btn">Browse products</Link>
    </EmptyState>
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
      <div className="section-head"><h1>Checkout</h1></div>

      <div className="split">
        <form onSubmit={onSubmit} className="stack">
          <div className="panel">
            <h3>Shipping details</h3>
            {error && <div className="alert error" role="alert">{error}</div>}
            <label>
              Delivery address
              <textarea required minLength={5} rows={4}
                placeholder="House / flat no., street, city, state, PIN"
                value={address} onChange={(e) => setAddress(e.target.value)} />
            </label>
          </div>

          <div className="panel pay-note">
            <Icon name="cash" size={30} />
            <div>
              <p><strong>Cash on Delivery</strong></p>
              <p className="muted">Pay when your order arrives. No card needed.</p>
            </div>
          </div>

          <button type="submit" disabled={busy} className="lg">
            {busy ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        <aside className="panel sticky">
          <h3>Order summary</h3>
          {cart.items.map(({ product, quantity }) => (
            <div className="summary-row" key={product._id}>
              <span>{product.name} <span className="muted">× {quantity}</span></span>
              <strong>{money(product.price * quantity)}</strong>
            </div>
          ))}
          <div className="summary-total"><span>Total</span><strong>{money(cart.subtotal)}</strong></div>
          <p className="muted">Free delivery. Cash on Delivery available.</p>
        </aside>
      </div>
    </>
  );
}
