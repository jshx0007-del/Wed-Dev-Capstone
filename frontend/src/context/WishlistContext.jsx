import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

/* The wishlist is a list of product ids kept in this browser, one list per account.
   It does not sync across devices; that needs a backend endpoint. */
const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

const read = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v : [];
  } catch { return []; }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const key = user ? `wishlist:${user.email}` : null;
  const [state, setState] = useState({ key: null, ids: [] });

  useEffect(() => { setState({ key, ids: key ? read(key) : [] }); }, [key]);

  const update = useCallback((fn) => {
    if (!key) return;
    const ids = fn(read(key));
    try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* storage unavailable */ }
    setState({ key, ids });
  }, [key]);

  const ids = state.key === key ? state.ids : [];
  const ready = state.key === key;
  const toggle = (id) => update((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const remove = useCallback((id) => update((list) => list.filter((x) => x !== id)), [update]);

  return (
    <WishlistContext.Provider value={{ ids, ready, toggle, remove, has: (id) => ids.includes(id) }}>
      {children}
    </WishlistContext.Provider>
  );
}
