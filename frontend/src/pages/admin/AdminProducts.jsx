import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const empty = { name: '', description: '', price: '', stock: '', category: '', imageUrl: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const load = () => {
    setLoading(true);
    api('/products?limit=50')
      .then((d) => setProducts(d.products))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setError('');
    const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editingId) await api(`/products/${editingId}`, { method: 'PUT', body });
      else await api('/products', { method: 'POST', body });
      setForm(empty); setEditingId(null);
      load();
      showToast(editingId ? 'Product updated' : 'Product added');
    } catch (err) { setError(err.message); }
  };

  const edit = (p) => {
    setEditingId(p._id);
    setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, category: p.category, imageUrl: p.imageUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api(`/products/${id}`, { method: 'DELETE' }); load(); showToast('Product deleted'); }
    catch (err) { setError(err.message); }
  };

  return (
    <>
      <div className="section-head">
        <h2>Manage Products</h2>
        <span className="badge in-stock">{products.length} products</span>
      </div>

      <div className="admin-form-wrap">
        <h3 style={{ marginBottom: 16 }}>{editingId ? 'Edit product' : 'Add new product'}</h3>
        {error && <div className="alert error" style={{ marginBottom: 12 }}>{error}</div>}
        <form onSubmit={onSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <label style={{ gridColumn: '1/-1' }}>
              Product name
              <input name="name" required placeholder="e.g. Wireless Earbuds" value={form.name} onChange={onChange} />
            </label>
            <label style={{ gridColumn: '1/-1' }}>
              Description
              <textarea name="description" rows={2} placeholder="Short product description" value={form.description} onChange={onChange} />
            </label>
            <label>
              Price (Rs.)
              <input name="price" type="number" min="0" required placeholder="999" value={form.price} onChange={onChange} />
            </label>
            <label>
              Stock qty
              <input name="stock" type="number" min="0" required placeholder="50" value={form.stock} onChange={onChange} />
            </label>
            <label>
              Category
              <input name="category" required placeholder="Electronics" value={form.category} onChange={onChange} />
            </label>
            <label>
              Image URL
              <input name="imageUrl" type="url" placeholder="https://..." value={form.imageUrl} onChange={onChange} />
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button>{editingId ? 'Save changes' : 'Add product'}</button>
            {editingId && (
              <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={p.imageUrl || `https://placehold.co/40x40/f9e8f0/be185d?text=P`}
                        alt={p.name}
                        style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <span style={{ fontWeight: 600, fontSize: '.875rem' }}>{p.name}</span>
                    </div>
                  </td>
                  <td><span className="product-category">{p.category}</span></td>
                  <td><span style={{ fontWeight: 700 }}>₹{p.price.toLocaleString('en-IN')}</span></td>
                  <td>
                    {p.stock === 0
                      ? <span className="badge out-stock">Out of stock</span>
                      : p.stock <= 5
                      ? <span className="badge low-stock">{p.stock} left</span>
                      : <span style={{ fontSize: '.875rem' }}>{p.stock}</span>
                    }
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button className="secondary sm" onClick={() => edit(p)}>Edit</button>
                      <button className="danger sm" onClick={() => remove(p._id)}>Delete</button>
                    </div>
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
