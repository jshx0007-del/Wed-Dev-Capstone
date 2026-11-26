import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const statusMeta = {
  placed:    { icon: '', label: 'Order placed',  next: 'Awaiting dispatch' },
  shipped:   { icon: '', label: 'Shipped',       next: 'On the way' },
  delivered: { icon: '', label: 'Delivered',     next: 'Enjoy your purchase!' },
};

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders/mine').then((d) => setOrders(d.orders)).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error" style={{ marginTop: 32 }}>{error}</div>;
  if (!orders) return <div className="loading-wrap"><div className="spinner" /></div>;
  if (!orders.length) return (
    <div className="empty-state" style={{ marginTop: 40 }}>
      <span className="empty-icon"></span>
      <h3>No orders yet</h3>
      <p>When you place orders, they will appear here.</p>
      <Link to="/" className="btn">Start shopping</Link>
    </div>
  );

  return (
    <>
      <div className="section-head">
        <h2>My orders</h2>
        <span className="muted">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
      </div>

      {orders.map((o) => {
        const meta = statusMeta[o.status] || { icon: '', label: o.status, next: '' };
        return (
          <div className="order-card" key={o._id}>
            <div className="order-header">
              <div>
                <span className="order-id">Order #{o._id.slice(-8).toUpperCase()}</span>
                <p className="order-meta">
                  {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  {' · '}
                  {o.shippingAddress}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <span className={`badge ${o.status}`}>{meta.icon} {meta.label}</span>
                <span className="muted" style={{ fontSize: '.75rem' }}>{meta.next}</span>
              </div>
            </div>
            <ul className="order-items">
              {o.items.map((i) => (
                <li key={i.product}>
                  <span>{i.name} <span className="muted">× {i.quantity}</span></span>
                  <span style={{ fontWeight: 600 }}>₹{(i.price * i.quantity).toLocaleString('en-IN')}</span>
                </li>
              ))}
            </ul>
            <div className="order-total">
              Total: ₹{o.totalAmount.toLocaleString('en-IN')}
            </div>
          </div>
        );
      })}
    </>
  );
}

