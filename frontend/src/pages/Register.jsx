import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-aside">
        <h2>ShopEasy</h2>
        <p>Create an account to add products to your cart and track your orders.</p>
      </div>
      <div className="auth-form">
        <div>
          <h1>Create account</h1>
          <p className="muted">It only takes your name, email and a password.</p>
        </div>
        {error && <div className="alert error" role="alert">{error}</div>}
        <form onSubmit={onSubmit} className="stack">
          <label>
            Full name
            <input
              name="name"
              required
              minLength={2}
              autoComplete="name"
              placeholder="Jane Doe"
              value={form.name}
              onChange={onChange}
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange}
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={onChange}
            />
                      </label>
          <button type="submit" disabled={busy} className="lg">
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          Already registered?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
