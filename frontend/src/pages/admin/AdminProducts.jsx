import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { ProductImage, Spinner, Toast, StockNote, money } from '../../components/ui.jsx';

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
        <h1>Products</h1>
        <span className="muted">{products.length} products</span>
      </div>

      <div className="panel mb">
        <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
        {error && <div className="alert error" role="alert">{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="form-grid mb">
            <label className="full">
              Product name
              <input name="name" required placeholder="e.g. Wireless Earbuds" value={form.name} onChange={onChange} />
            </label>
            <label className="full">
              Description
              <textarea name="description" rows={2} placeholder="Short product description" value={form.description} onChange={onChange} />
            </label>
            <label>
              Price (₹)
              <input name="price" type="number" min="0" required placeholder="999" value={form.price} onChange={onChange} />
            </label>
            <label>
              Stock quantity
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
          <div className="row-actions" style={{ justifyContent: 'flex-start' }}>
            <button type="submit">{editingId ? 'Save changes' : 'Add product'}</button>
            {editingId && (
              <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? <Spinner /> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th className="num">Price</th><th>Stock</th><th className="num">Actions</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div className="cell-product">
                      <ProductImage product={p} className="thumb" />
                      <span>{p.name}</span>
                    </div>
                  </td>
                  <td className="muted">{p.category}</td>
                  <td className="num"><strong>{money(p.price)}</strong></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{p.stock > 5 ? p.stock : <StockNote stock={p.stock} />}</td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="secondary sm" onClick={() => edit(p)}>Edit</button>
                      <button type="button" className="danger sm" onClick={() => remove(p._id)}>Delete</button>
                    </div>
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
