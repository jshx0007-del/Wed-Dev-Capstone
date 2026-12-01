import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Spinner, EmptyState, money, shortId, formatDate } from '../components/ui.jsx';

const STEPS = ['placed', 'shipped', 'delivered'];
const STEP_LABELS = { placed: 'Order placed', shipped: 'Shipped', delivered: 'Delivered' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders/mine').then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error" role="alert">{error}</div>;
  if (!orders) return <Spinner />;
  if (!orders.length) return (
    <EmptyState title="No orders yet" text="When you place orders, they will appear here.">
      <Link to="/" className="btn">Browse products</Link>
    </EmptyState>
  );

  return (
    <div className="narrow">
      <div className="section-head">
        <h1>My orders</h1>
        <span className="muted">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
      </div>

      {orders.map((o) => {
        const step = STEPS.indexOf(o.status);
        return (
          <article className="order-card" key={o._id}>
            <div className="order-header">
              <div>
                <h3>Order {shortId(o._id)}</h3>
                <p className="muted">{formatDate(o.createdAt)}</p>
              </div>
              <span className={`badge ${o.status}`}>{STEP_LABELS[o.status] || o.status}</span>
            </div>
            {step >= 0 && (
              <ol className="progress" style={{ listStyle: 'none' }} aria-label="Order progress">
                {STEPS.map((s, i) => (
                  <li key={s} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
                    {STEP_LABELS[s]}
                  </li>
                ))}
              </ol>
            )}
            <ul>
              {o.items.map((i) => (
                <li className="summary-row" key={i.product}>
                  <span>{i.name} <span className="muted">× {i.quantity}</span></span>
                  <span>{money(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="order-foot">
              <span className="muted">Delivering to: {o.shippingAddress}</span>
              <strong>Total {money(o.totalAmount)}</strong>
            </div>
          </article>
        );
      })}
    </div>
  );
}
