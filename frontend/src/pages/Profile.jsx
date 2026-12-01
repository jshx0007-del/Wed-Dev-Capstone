import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import { Toast, money, shortId, initialsOf, formatDate } from '../components/ui.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  /* ── order summary ── */
  const [orders, setOrders] = useState(null);
  const [ordersError, setOrdersError] = useState('');

  /* ── change password ── */
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  /* ── toast ── */
  const [toast, setToast] = useState('');
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800); };

  useEffect(() => {
    api('/orders/mine')
      .then((d) => setOrders(d.orders))
      .catch((e) => setOrdersError(e.message));
  }, []);

  const totalSpent = orders
    ? orders.reduce((s, o) => s + o.totalAmount, 0)
    : 0;

  const statusCounts = { placed: 0, shipped: 0, delivered: 0 };
  (orders || []).forEach((o) => {
    if (statusCounts[o.status] !== undefined) statusCounts[o.status]++;
  });

  const onPwChange = (e) => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const onPwSubmit = async (e) => {
    e.preventDefault();
    setPwError(''); setPwSuccess('');
    if (pwForm.newPassword !== pwForm.confirm) {
      setPwError('New passwords do not match.'); return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('Password must be at least 6 characters.'); return;
    }
    setPwBusy(true);
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      showToast('Password updated.');
    } catch (err) {
      setPwError(err.message);
    } finally { setPwBusy(false); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const joinedDate = user?.createdAt ? formatDate(user.createdAt) : null;
  const roleLabel = user?.role === 'admin' ? 'Administrator' : 'Customer';

  return (
    <div className="narrow">
      <div className="profile-head">
        <div className="avatar">{initialsOf(user?.name)}</div>
        <div>
          <h1>{user?.name}</h1>
          <p>{user?.email}</p>
        </div>
        <button type="button" className="secondary" onClick={handleLogout}>Log out</button>
      </div>

      <dl className="stats">
        {[
          ['Total orders', orders?.length ?? '…'],
          ['Total spent', orders ? money(totalSpent) : '…'],
          ['Placed', statusCounts.placed],
          ['Shipped', statusCounts.shipped],
          ['Delivered', statusCounts.delivered],
        ].map(([label, val]) => (
          <div key={label} className="stat"><dt>{label}</dt><dd>{val}</dd></div>
        ))}
      </dl>

      {ordersError && <div className="alert error" role="alert">{ordersError}</div>}

      <div className="two-col">
        <div className="panel">
          <h3>Account details</h3>
          <dl className="details mb">
            <div><dt>Full name</dt><dd>{user?.name}</dd></div>
            <div><dt>Email</dt><dd>{user?.email}</dd></div>
            <div><dt>Account type</dt><dd>{roleLabel}</dd></div>
            {joinedDate && <div><dt>Member since</dt><dd>{joinedDate}</dd></div>}
          </dl>
          <Link to="/orders" className="btn secondary block">View my orders</Link>
        </div>

        <div className="panel">
          <h3>Change password</h3>
          {pwError && <div className="alert error" role="alert">{pwError}</div>}
          <form onSubmit={onPwSubmit} className="stack">
            <label>
              Current password
              <input
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={pwForm.currentPassword}
                onChange={onPwChange}
              />
            </label>
            <label>
              New password
              <input
                name="newPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                value={pwForm.newPassword}
                onChange={onPwChange}
              />
            </label>
            <label>
              Confirm new password
              <input
                name="confirm"
                type="password"
                required
                autoComplete="new-password"
                placeholder="Repeat new password"
                value={pwForm.confirm}
                onChange={onPwChange}
              />
            </label>
            <button type="submit" disabled={pwBusy}>
              {pwBusy ? 'Saving…' : 'Update password'}
            </button>
          </form>
        </div>
      </div>

      {orders && orders.length > 0 && (
        <div className="panel">
          <div className="section-head">
            <h3>Recent orders</h3>
            <Link to="/orders">View all</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Order</th><th>Date</th><th>Items</th><th className="num">Total</th><th>Status</th></tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o._id}>
                    <td><strong>{shortId(o._id)}</strong></td>
                    <td className="muted">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                    <td className="muted">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                    <td className="num"><strong>{money(o.totalAmount)}</strong></td>
                    <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}
