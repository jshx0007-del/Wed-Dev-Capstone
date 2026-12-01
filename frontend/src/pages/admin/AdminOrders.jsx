import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner, Toast, EmptyState, money, shortId, formatDate } from '../../components/ui.jsx';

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
      <div className="section-head"><h1>All orders</h1></div>

      <div className="chips mb" role="group" aria-label="Order status">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
            {/* counts come from the loaded list, so only show them when it covers that status */}
            {s && (!filter || filter === s) && <span>{counts[s]}</span>}
          </button>
        ))}
      </div>

      {error && <div className="alert error" role="alert">{error}</div>}

      {loading ? <Spinner /> : orders.length === 0 ? (
        <EmptyState title="No orders found" text="Try a different status." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Items</th><th className="num">Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <strong>{shortId(o._id)}</strong>
                    <p className="muted">{formatDate(o.createdAt, 'short')}</p>
                  </td>
                  <td>
                    <strong>{o.user?.name}</strong>
                    <p className="muted">{o.user?.email}</p>
                  </td>
                  <td className="muted">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                  <td className="num"><strong>{money(o.totalAmount)}</strong></td>
                  <td>
                    <select aria-label={`Status of order ${shortId(o._id)}`} value={o.status}
                      onChange={(e) => setStatus(o._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Toast message={toast} />
    </>
  );
}
