import { useAuth } from '../context/AuthContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { Icon } from './ui.jsx';

export default function WishlistButton({ product, className = '' }) {
  const { user, isAdmin } = useAuth();
  const { has, toggle } = useWishlist();
  if (!user || isAdmin) return null;
  const saved = has(product._id);
  return (
    <button type="button" className={`wish ${className}`} aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`} title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      onClick={() => toggle(product._id)}>
      <Icon name="heart" />
    </button>
  );
}
