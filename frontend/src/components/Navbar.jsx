import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Icon, initialsOf } from './ui.jsx';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">ShopEasy</Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Shop</NavLink>
          {user && <NavLink to="/orders" end>My orders</NavLink>}
          {isAdmin && (
            <>
              <NavLink to="/admin/products">Products</NavLink>
              <NavLink to="/admin/orders">Orders</NavLink>
              <NavLink to="/admin/report">Report</NavLink>
            </>
          )}
        </nav>

        <div className="nav-user">
          <button type="button" className="icon-btn" onClick={toggle}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>

          {user ? (
            <>
              {!isAdmin && (
                <NavLink to="/wishlist" className="icon-btn" aria-label="Wishlist" title="Wishlist">
                  <Icon name="heart" size={20} />
                </NavLink>
              )}
              {!isAdmin && (
                <NavLink to="/cart" className="icon-btn cart-link" aria-label={`Cart, ${count} items`} title="Cart">
                  <Icon name="bag" size={20} />
                  {count > 0 && <span className="cart-count">{count}</span>}
                </NavLink>
              )}
              <NavLink to="/profile" className="nav-avatar" title={`${user.name}'s profile${isAdmin ? ' (Admin)' : ''}`}>
                {initialsOf(user.name)}
              </NavLink>
              <button type="button" className="link subtle" onClick={async () => { await logout(); navigate('/'); }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-signin">Sign in</NavLink>
              <NavLink to="/register" className="btn sm">Create account</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
