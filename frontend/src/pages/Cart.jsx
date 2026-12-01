import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { ProductImage, EmptyState, QtyStepper, money } from '../components/ui.jsx';

export default function Cart() {
  const { cart, updateItem, removeItem } = useCart();
  const [error, setError] = useState('');

  const run = async (fn) => {
    setError('');
    try { await fn(); } catch (e) { setError(e.message); }
  };

  if (!cart.items.length) return (
    <EmptyState title="Your cart is empty" text="Products you add will appear here.">
      <Link to="/" className="btn">Browse products</Link>
    </EmptyState>
  );

  return (
    <>
      <div className="section-head">
        <h1>Your cart</h1>
        <span className="muted">{cart.items.length} item{cart.items.length !== 1 ? 's' : ''}</span>
      </div>

      {error && <div className="alert error" role="alert">{error}</div>}

      <div className="split">
        <ul className="line-list">
          {cart.items.map(({ product, quantity }) => (
            <li className="cart-line" key={product._id}>
              <ProductImage product={product} className="thumb" />
              <div>
                <Link to={`/products/${product._id}`} className="product-name">{product.name}</Link>
                <p className="muted">{money(product.price)} each</p>
                <button type="button" className="link subtle" onClick={() => run(() => removeItem(product._id))}>Remove</button>
              </div>
              <QtyStepper value={quantity} max={product.stock}
                onStep={(n) => n >= 1 && run(() => updateItem(product._id, n))}
                onInput={(e) => e.target.value && run(() => updateItem(product._id, Number(e.target.value)))} />
              <span className="line-total">{money(product.price * quantity)}</span>
            </li>
          ))}
        </ul>

        <aside className="panel sticky">
          <div className="summary-total"><span>Subtotal</span><strong>{money(cart.subtotal)}</strong></div>
          <Link to="/checkout" className="btn lg block">Checkout</Link>
        </aside>
      </div>
    </>
  );
}
