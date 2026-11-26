import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '';

  return (
    <header className="nav">
      <Link to="/" className="brand">ShopEasy</Link>

      <nav>
        <NavLink to="/" end>Shop</NavLink>
        {user && !isAdmin && (
          <NavLink to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            Cart
            {count > 0 && <span className="cart-count">{count}</span>}
          </NavLink>
        )}
        {user && <NavLink to="/orders">My Orders</NavLink>}
        {isAdmin && (
          <>
            <NavLink to="/admin/products">Products</NavLink>
            <NavLink to="/admin/orders">Orders</NavLink>
            <NavLink to="/admin/report">Report</NavLink>
          </>
        )}
      </nav>

      <div className="nav-user">
        <button
          className="theme-toggle"
          onClick={toggle}
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle dark mode"
        >
          {dark ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            <NavLink to="/profile" className="nav-avatar" title={`${user.name}'s profile`}>
              {initials}
            </NavLink>
            <span className="nav-greeting">
              {user.name.split(' ')[0]}{isAdmin && ' (Admin)'}
            </span>
            <button className="secondary sm" onClick={async () => { await logout(); navigate('/'); }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="btn-nav-register">Register</NavLink>
          </>
        )}
      </div>
    </header>
  );
}
