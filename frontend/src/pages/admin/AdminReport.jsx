import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner, money } from '../../components/ui.jsx';

export default function AdminReport() {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/reports/sales').then(setR).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert error" role="alert">{error}</div>;
  if (!r) return <Spinner />;

  const max = Math.max(1, ...r.revenueByCategory.map((c) => c.revenue));

  const stats = [
    ['Total revenue', money(r.totalRevenue)],
    ['Total orders', r.totalOrders],
    ['Units sold', r.totalUnitsSold],
    ...(r.totalOrders > 0 ? [['Average order value', money(Math.round(r.totalRevenue / r.totalOrders))]] : []),
  ];

  return (
    <>
      <div className="section-head"><h1>Sales report</h1></div>

      <dl className="stats">
        {stats.map(([label, val]) => (
          <div className="stat" key={label}><dt>{label}</dt><dd>{val}</dd></div>
        ))}
      </dl>

      <div className="panel mb">
        <h3>Revenue by category</h3>
        {r.revenueByCategory.length === 0 ? (
          <p className="muted">No sales data yet.</p>
        ) : (
          r.revenueByCategory.map((c) => (
            <div className="barrow" key={c._id}>
              <span title={c._id}>{c._id}</span>
              <div className="bar"><div style={{ width: `${(c.revenue / max) * 100}%` }} /></div>
              <span className="num">{money(c.revenue)} <span className="muted">({c.unitsSold} units)</span></span>
            </div>
          ))
        )}
      </div>

      <div className="panel">
        <h3>Top-selling products</h3>
        {r.topProducts.length === 0 ? (
          <p className="muted">No sales data yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Rank</th><th>Product</th><th className="num">Units sold</th><th className="num">Revenue</th></tr>
              </thead>
              <tbody>
                {r.topProducts.map((p, i) => (
                  <tr key={p._id}>
                    <td className="muted">{i + 1}</td>
                    <td><strong>{p.name}</strong></td>
                    <td className="num">{p.unitsSold}</td>
                    <td className="num"><strong>{money(p.revenue)}</strong></td>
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
