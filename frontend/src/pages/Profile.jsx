import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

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
      showToast('Password changed successfully!');
    } catch (err) {
      setPwError(err.message);
    } finally { setPwBusy(false); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  /* Initials avatar */
  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>

      {/* ── Hero Card ── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--brand) 0%, #3b82f6 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: '36px 32px',
        marginBottom: 28,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        flexWrap: 'wrap',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* subtle circles */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.07)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -30, right: 60, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,.05)', pointerEvents: 'none' }} />

        {/* Avatar */}
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(8px)',
          border: '3px solid rgba(255,255,255,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.8rem', fontWeight: 800, color: '#fff',
          flexShrink: 0, letterSpacing: '-.03em',
        }}>
          {initials}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ color: 'rgba(255,255,255,.65)', fontSize: '.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 4 }}>
            {user?.role === 'admin' ? 'Administrator' : 'Customer'}
          </p>
          <h2 style={{ color: '#fff', margin: 0, fontSize: '1.75rem' }}>{user?.name}</h2>
          <p style={{ color: 'rgba(255,255,255,.75)', fontSize: '.9rem', marginTop: 4 }}>{user?.email}</p>
          {joinedDate && (
            <p style={{ color: 'rgba(255,255,255,.55)', fontSize: '.78rem', marginTop: 6 }}>
              Member since {joinedDate}
            </p>
          )}
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,.3)',
            backdropFilter: 'blur(8px)', padding: '8px 18px', borderRadius: 'var(--radius-sm)',
            fontWeight: 600, cursor: 'pointer', fontSize: '.875rem', flexShrink: 0,
          }}
        >
          Logout
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { icon: '', label: 'Total orders', val: orders?.length ?? '…' },
          { icon: '💰', label: 'Total spent', val: orders ? `₹${totalSpent.toLocaleString('en-IN')}` : '…' },
          { icon: '', label: 'Placed', val: statusCounts.placed },
          { icon: '', label: 'Shipped', val: statusCounts.shipped },
          { icon: '', label: 'Delivered', val: statusCounts.delivered },
        ].map(({ icon, label, val }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon">{icon}</div>
            <p className="stat-label">{label}</p>
            <p className="stat-val" style={{ fontSize: '1.4rem' }}>{val}</p>
          </div>
        ))}
      </div>

      {ordersError && <div className="alert error" style={{ marginBottom: 16 }}>{ordersError}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

        {/* ── Account Info ── */}
        <div className="admin-form-wrap">
          <h3 style={{ marginBottom: 16 }}>Account details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <p style={{ fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--fg-muted)', marginBottom: 3 }}>Full name</p>
              <p style={{ fontWeight: 600 }}>{user?.name}</p>
            </div>
            <div>
              <p style={{ fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--fg-muted)', marginBottom: 3 }}>Email</p>
              <p style={{ fontWeight: 600 }}>{user?.email}</p>
            </div>
            <div>
              <p style={{ fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--fg-muted)', marginBottom: 3 }}>Role</p>
              <span className={`badge ${user?.role === 'admin' ? 'shipped' : 'in-stock'}`}>
                {user?.role === 'admin' ? 'Admin' : 'Customer'}
              </span>
            </div>
            {joinedDate && (
              <div>
                <p style={{ fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--fg-muted)', marginBottom: 3 }}>Joined</p>
                <p style={{ fontWeight: 600 }}>{joinedDate}</p>
              </div>
            )}
            <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '4px 0' }} />
            <Link to="/orders" className="btn secondary" style={{ width: '100%', justifyContent: 'center' }}>
              View my orders
            </Link>
          </div>
        </div>

        {/* ── Change Password ── */}
        <div className="admin-form-wrap">
          <h3 style={{ marginBottom: 16 }}>Change password</h3>
          {pwError && <div className="alert error" style={{ marginBottom: 12 }}>{pwError}</div>}
          <form onSubmit={onPwSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
            <button type="submit" disabled={pwBusy} style={{ marginTop: 4 }}>
              {pwBusy ? '⏳ Saving…' : '💾 Update password'}
            </button>
          </form>
        </div>
      </div>

      {/* ── Recent orders preview ── */}
      {orders && orders.length > 0 && (
        <div className="admin-form-wrap" style={{ marginTop: 20 }}>
          <div className="section-head" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Recent orders</h3>
            <Link to="/orders" style={{ fontSize: '.875rem', fontWeight: 600 }}>View all → </Link>
          </div>
          <div className="table-wrap" style={{ boxShadow: 'none', border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o._id}>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '.8rem' }}>
                      #{o._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="muted">
                      {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="muted">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{o.totalAmount.toLocaleString('en-IN')}</td>
                    <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-portal">
          <div className="toast success">{toast}</div>
        </div>
      )}
    </div>
  );
}

