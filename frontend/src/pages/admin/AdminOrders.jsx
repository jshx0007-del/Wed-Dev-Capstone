import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const STATUSES = ['placed', 'shipped', 'delivered'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  const load = () => {
    setLoading(true);
    api(`/admin/orders${filter ? `?status=${filter}` : ''}`)
      .then((d) => setOrders(d.orders))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filter]); // eslint-disable-line

  const setStatus = async (id, status) => {
    setError('');
    try {
      await api(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status } });
      showToast('Status updated');
      load();
    } catch (e) { setError(e.message); }
  };

  const counts = { placed: 0, shipped: 0, delivered: 0 };
  orders.forEach((o) => { if (counts[o.status] !== undefined) counts[o.status]++; });

  return (
    <>
      <div className="section-head">
        <h2>All Orders</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: 'auto', flex: 'none' }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Quick stat pills */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        {STATUSES.map((s) => (
          <div key={s}
            onClick={() => setFilter(filter === s ? '' : s)}
            style={{
              cursor: 'pointer',
              background: filter === s ? 'var(--brand)' : 'var(--surface)',
              color: filter === s ? '#fff' : 'var(--fg)',
              border: `1px solid ${filter === s ? 'var(--brand)' : 'var(--line)'}`,
              borderRadius: 'var(--radius-full)',
              padding: '6px 16px',
              fontSize: '.82rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              userSelect: 'none',
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
            <span style={{
              background: filter === s ? 'rgba(255,255,255,.25)' : 'var(--brand-light)',
              color: filter === s ? '#fff' : 'var(--brand)',
              borderRadius: 'var(--radius-full)',
              padding: '0 7px',
              fontSize: '.75rem',
            }}>{counts[s]}</span>
          </div>
        ))}
      </div>

      {error && <div className="alert error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" style={{ fontSize: '2rem' }}>—</span>
          <h3>No orders found</h3>
          <p>Try changing the status filter.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <p style={{ fontWeight: 700, fontSize: '.875rem' }}>#{o._id.slice(-8).toUpperCase()}</p>
                    <p className="muted">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </td>
                  <td>
                    <p style={{ fontWeight: 600 }}>{o.user?.name}</p>
                    <p className="muted">{o.user?.email}</p>
                  </td>
                  <td style={{ maxWidth: 220 }}>
                    <p style={{ fontSize: '.82rem', color: 'var(--fg-muted)', lineHeight: 1.5 }}>
                      {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                    </p>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>₹{o.totalAmount.toLocaleString('en-IN')}</span>
                  </td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => setStatus(o._id, e.target.value)}
                      style={{ width: 'auto', fontSize: '.82rem' }}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toast && (
        <div className="toast-portal">
          <div className="toast success">{toast}</div>
        </div>
      )}
    </>
  );
}
