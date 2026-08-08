import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/http';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0, discount: 0, delivery: 0, total: 0, promotion: null });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async (promotionCode = '') => {
    setLoading(true);
    try {
      const data = await api(`/cart${promotionCode ? `?promotionCode=${encodeURIComponent(promotionCode)}` : ''}`);
      setCart(data.cart);
      return data.cart;
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (!authLoading) refresh(); }, [user, authLoading, refresh]);

  const act = useCallback(async (operation, successMessage) => {
    try {
      const data = await operation();
      setCart(data.cart);
      setMessage(successMessage);
      window.setTimeout(() => setMessage(''), 2200);
      return data.cart;
    } catch (error) {
      setMessage(error.message || 'Basket operation failed.');
      window.setTimeout(() => setMessage(''), 3000);
      return null;
    }
  }, []);

  const value = useMemo(() => ({
    cart, loading, message, refresh,
    add: (productId, quantity = 1) => act(() => api('/cart/items', { method: 'POST', body: { productId, quantity } }), 'Added to basket.'),
    update: (productId, quantity) => act(() => api(`/cart/items/${productId}`, { method: 'PATCH', body: { quantity } }), 'Basket updated.'),
    remove: (productId) => act(() => api(`/cart/items/${productId}`, { method: 'DELETE' }), 'Item removed.'),
    clear: () => act(() => api('/cart', { method: 'DELETE' }), 'Basket cleared.')
  }), [cart, loading, message, refresh, act]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
