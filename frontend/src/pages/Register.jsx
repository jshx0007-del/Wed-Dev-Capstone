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
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"></div>
        <div>
          <h2>Create account</h2>
          <p className="auth-subtitle">Join ShopEasy — it's free and takes 30 seconds</p>
        </div>
        <hr className="auth-divider" />
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
            <span className="hint">Use at least 6 characters</span>
          </label>
          <button type="submit" disabled={busy} className="lg" style={{ marginTop: 4 }}>
            {busy ? '⏳ Creating…' : 'Create account → '}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: '.875rem', color: 'var(--fg-muted)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

