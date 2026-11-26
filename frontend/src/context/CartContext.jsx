import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0 });

  const refresh = useCallback(async () => {
    if (!user) return setCart({ items: [], subtotal: 0 });
    try { setCart(await api('/cart')); } catch { /* ignore */ }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const addItem = async (productId, quantity = 1) =>
    setCart(await api('/cart', { method: 'POST', body: { productId, quantity } }));
  const updateItem = async (productId, quantity) =>
    setCart(await api(`/cart/${productId}`, { method: 'PUT', body: { quantity } }));
  const removeItem = async (productId) =>
    setCart(await api(`/cart/${productId}`, { method: 'DELETE' }));

  const count = cart.items.reduce((n, i) => n + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, count, refresh, addItem, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}
