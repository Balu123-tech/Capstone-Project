import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartApi } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart]     = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const { data } = await cartApi.get();
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addItem = useCallback(async (bookId, quantity = 1) => {
    const { data } = await cartApi.addItem({ book_id: bookId, quantity });
    await fetchCart();
    return data;
  }, [fetchCart]);

  const updateItem = useCallback(async (cartItemId, quantity) => {
    await cartApi.updateItem(cartItemId, { quantity });
    await fetchCart();
  }, [fetchCart]);

  const removeItem = useCallback(async (cartItemId) => {
    await cartApi.removeItem(cartItemId);
    await fetchCart();
  }, [fetchCart]);

  const clearCart = useCallback(async () => {
    await cartApi.clearCart();
    setCart(null);
  }, []);

  const itemCount = cart?.item_count ?? 0;

  return (
    <CartContext.Provider value={{
      cart, loading, itemCount,
      fetchCart, addItem, updateItem, removeItem, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
