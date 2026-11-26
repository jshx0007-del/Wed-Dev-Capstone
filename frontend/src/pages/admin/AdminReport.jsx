import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export default function AdminReport() {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/reports/sales').then(setR).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error" style={{ marginTop: 32 }}>{error}</div>;
  if (!r) return <div className="loading-wrap"><div className="spinner" /></div>;

  const max = Math.max(1, ...r.revenueByCategory.map((c) => c.revenue));

  return (
    <>
      <div className="section-head">
        <h2>Sales Report</h2>
      </div>

      <div className="stats">
        <div className="stat-card">
          <p className="stat-label">Total Revenue</p>
          <p className="stat-val">₹{Number(r.totalRevenue).toLocaleString('en-IN')}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Orders</p>
          <p className="stat-val">{r.totalOrders}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Units Sold</p>
          <p className="stat-val">{r.totalUnitsSold}</p>
        </div>
        {r.totalOrders > 0 && (
          <div className="stat-card">
            <p className="stat-label">Avg Order Value</p>
            <p className="stat-val">₹{Math.round(r.totalRevenue / r.totalOrders).toLocaleString('en-IN')}</p>
          </div>
        )}
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: 24 }}>
        <h3 style={{ marginBottom: 20 }}>Revenue by Category</h3>
        {r.revenueByCategory.length === 0 ? (
          <p className="muted">No sales data yet.</p>
        ) : (
          r.revenueByCategory.map((c) => (
            <div className="barrow" key={c._id}>
              <span className="barlabel" title={c._id}>{c._id}</span>
              <div className="bar">
                <div style={{ width: `${(c.revenue / max) * 100}%` }} />
              </div>
              <span className="bar-val">
                ₹{c.revenue.toLocaleString('en-IN')}
                <span className="muted" style={{ marginLeft: 4, fontSize: '.75rem' }}>({c.unitsSold} units)</span>
              </span>
            </div>
          ))
        )}
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
        <h3 style={{ marginBottom: 16 }}>Top-Selling Products</h3>
        {r.topProducts.length === 0 ? (
          <p className="muted">No sales data yet.</p>
        ) : (
          <div className="table-wrap" style={{ boxShadow: 'none', border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th style={{ textAlign: 'right' }}>Units sold</th>
                  <th style={{ textAlign: 'right' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {r.topProducts.map((p, i) => (
                  <tr key={p._id}>
                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: 'var(--surface-alt)',
                        border: '1px solid var(--line)',
                        fontWeight: 700,
                        fontSize: '.8rem',
                        color: 'var(--fg-muted)',
                      }}>
                        {i + 1}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ textAlign: 'right' }}>{p.unitsSold}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--brand)' }}>
                      ₹{p.revenue.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
